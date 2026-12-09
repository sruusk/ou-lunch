import mongoose from 'mongoose';
import { getRestaurantModel } from './models/restaurant';

let connection: mongoose.Connection | null = null;

export const connectDb = async (): Promise<mongoose.Connection> => {
  if (connection?.readyState === 1) return connection;

  const runtimeConfig = useRuntimeConfig();
  // Use the database from the connection URL if present, otherwise fall back to the configured name
  const url = new URL(runtimeConfig.dbUrl);
  const hasDatabase = url.pathname.length > 1;
  const dbUrl = hasDatabase ? runtimeConfig.dbUrl : `${runtimeConfig.dbUrl}/${runtimeConfig.dbName}`;

  const conn = await mongoose.createConnection(dbUrl).asPromise();
  await getRestaurantModel(conn).createIndexes();

  connection = conn;
  console.log('Connected to MongoDB');
  return conn;
};

export const getDb = async (): Promise<mongoose.Connection> => {
  if (connection?.readyState === 1) return connection;
  return connectDb();
};
