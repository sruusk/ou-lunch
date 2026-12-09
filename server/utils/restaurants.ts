import type { Menu, Restaurant, RestaurantFilter, RestaurantMeta } from '~~/shared/types/types';
import { todayInHelsinki } from '~~/shared/utils/date';
import { getDb } from './mongodb';
import { getRestaurantModel } from './models/restaurant';

const getRestaurantCollection = async () => {
  const conn = await getDb();
  return getRestaurantModel(conn);
};

/**
 * Restaurants with their menus from today onwards. Old menu days are filtered
 * out in the database query so they are never transferred to the server.
 */
export const getMenus = async (filter: RestaurantFilter = {}): Promise<Restaurant[]> => {
  try {
    const today = todayInHelsinki();
    const restaurants = await (await getRestaurantCollection()).aggregate([
      { $match: filter },
      { $addFields: { menu: { $filter: { input: '$menu', as: 'day', cond: { $gte: ['$$day.date', today] } } } } },
      { $match: { 'menu.0': { $exists: true } } },
    ]).exec();
    return restaurants as unknown as Restaurant[];
  }
  catch (err) {
    console.error(err);
    throw new Error('Failed to get menus', { cause: err });
  }
};

export const upsertRestaurant = async (details: RestaurantMeta): Promise<void> => {
  const { name, url, campus, city, provider, openingHours } = details;
  try {
    await (await getRestaurantCollection()).updateOne(
      { name },
      { $set: { name, url, city, campus, provider, menu: [], ...(openingHours && { openingHours }) } },
      { upsert: true },
    );
  }
  catch (err) {
    console.error(JSON.stringify(err, null, 2));
    throw new Error('Failed to add or update restaurant', { cause: err });
  }
};

export const updateMenu = async (name: string, date: Date, menu: {
  en: MenuCategory[];
  fi: MenuCategory[];
}): Promise<void> => {
  try {
    date.setUTCHours(0, 0, 0, 0);
    const collection = await getRestaurantCollection();
    const restaurant = await collection.findOne({ name, 'menu.date': date });
    if (restaurant) {
      const index = restaurant.menu.findIndex(m => m.date.getTime() === date.getTime());
      const result = await collection.updateOne({ name, [`menu.${index}.date`]: date }, { $set: { [`menu.${index}`]: { date, ...menu } } });
      if (result.matchedCount === 0) {
        console.warn(`Menu update for ${name} on ${date.toISOString()} matched no document; the menu array may have changed between read and write`);
      }
    }
    else {
      await collection.updateOne({ name }, { $push: { menu: { date, ...menu } } });
    }
  }
  catch (err: unknown) {
    const error = err as { code?: number };
    if (error.code === 121) {
      console.log(JSON.stringify(menu, null, 2), JSON.stringify(error, null, 2), name); // Validation error
    }
    else {
      console.error(err);
    }
    throw new Error('Failed to update menu', { cause: err });
  }
};

export const updatePrices = async (name: string, prices: Price[]): Promise<void> => {
  try {
    await (await getRestaurantCollection()).updateOne({ name }, { $set: { prices } });
  }
  catch (err) {
    console.error(err);
    throw new Error('Failed to update prices', { cause: err });
  }
};

export const updateNonNormalOpeningHours = async (name: string, nonNormalOpeningHours: NonNormalOpeningHours[]): Promise<void> => {
  try {
    await (await getRestaurantCollection()).updateOne({ name }, { $set: { nonNormalOpeningHours } });
  }
  catch (err) {
    console.error(err);
    throw new Error('Failed to update non-normal opening hours', { cause: err });
  }
};

/**
 * A menu source (restaurant provider). Implementations only fetch and format
 * menus; persisting them is handled by `syncProvider`.
 */
export interface MenuProvider {
  name: string;
  fetchMenus: () => Promise<(RestaurantMeta & { menu: Menu[] })[]>;
}

/**
 * Persists a provider's menus: upserts restaurant metadata and writes every
 * menu day. All writes are awaited so failures surface as task errors.
 */
export const syncProvider = async (provider: MenuProvider): Promise<void> => {
  const restaurants = await provider.fetchMenus();
  for (const restaurant of restaurants) {
    await upsertRestaurant(restaurant);
    for (const day of restaurant.menu) {
      await updateMenu(restaurant.name, day.date, { en: day.en, fi: day.fi });
    }
  }
};
