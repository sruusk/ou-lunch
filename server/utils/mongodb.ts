import mongoose from 'mongoose';
import { getRestaurantModel } from './models/restaurant';

let connection: mongoose.Connection | null = null;

export const getDbConnectionOptions = (dbUrl: string, dbName: string): mongoose.ConnectOptions => {
  const hasDatabase = /^mongodb(?:\+srv)?:\/\/[^/?]+\/[^/?]+/.test(dbUrl);
  return hasDatabase || !dbName ? {} : { dbName };
};

export const connectDb = async (): Promise<mongoose.Connection> => {
  if (connection?.readyState === 1) return connection;

  const runtimeConfig = useRuntimeConfig();
  // Use the database from the connection URL if present, otherwise fall back to the configured name.
  // Passing dbName as a Mongoose option avoids mangling query strings and preserves the default authSource.
  const options = getDbConnectionOptions(runtimeConfig.dbUrl, runtimeConfig.dbName);

  const conn = await mongoose.createConnection(runtimeConfig.dbUrl, options).asPromise();
  await getRestaurantModel(conn).createIndexes();

  connection = conn;
  console.log('Connected to MongoDB');
  return conn;
};

export const getDb = async (): Promise<mongoose.Connection> => {
  if (connection?.readyState === 1) return connection;
  return connectDb();
};
