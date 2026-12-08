import { Schema, type Model } from 'mongoose';
import type { RestaurantDocument } from './types';
import type { Menu, MenuCategory, MenuItem, NonNormalOpeningHours, Price, Restaurant, RestaurantFilter, RestaurantMeta } from '~~/shared/types/types';

export type { Menu, MenuCategory, MenuItem, NonNormalOpeningHours, Price, Restaurant, RestaurantFilter, RestaurantMeta };

const openingWindowSchema = new Schema({
  hours: { type: Number, required: true },
  minutes: { type: Number, required: true, min: 0, max: 59 },
}, { _id: false });

const lunchWindowSchema = new Schema({
  day: { type: Number, required: true, min: 0, max: 6 },
  open: { type: openingWindowSchema, required: true },
  close: { type: openingWindowSchema, required: true },
}, { _id: false });

const nonNormalOpeningHoursSchema = new Schema({
  day: { type: String, required: true },
  open: { type: openingWindowSchema, required: true },
  close: { type: openingWindowSchema, required: true },
}, { _id: false });

const menuItemSchema = new Schema({
  name: { type: String, required: true },
  diets: { type: String },
  ingredients: { type: String },
}, { _id: false });

const menuCategorySchema = new Schema({
  name: { type: String, required: true },
  items: { type: [menuItemSchema], required: true, default: [] },
}, { _id: false });

const menuSchema = new Schema({
  date: { type: Date, required: true },
  en: { type: [menuCategorySchema], required: true, default: [] },
  fi: { type: [menuCategorySchema], required: true, default: [] },
}, { _id: false });

const priceSchema = new Schema({
  title_fi: { type: String, required: true },
  title_en: { type: String, required: true },
  student: { type: String, required: true },
  staff: { type: String, required: true },
  other: { type: String, required: true },
}, { _id: false });

export const restaurantSchema = new Schema({
  name: { type: String, required: true, unique: true },
  url: { type: String, required: true },
  city: { type: String, required: true },
  campus: { type: String, required: true },
  provider: { type: String, required: true, enum: Object.values(Provider) },
  prices: { type: [priceSchema], default: [] },
  openingHours: { type: [lunchWindowSchema], default: [] },
  nonNormalOpeningHours: { type: [nonNormalOpeningHoursSchema], default: [] },
  menu: { type: [menuSchema], default: [] },
});

restaurantSchema.index({ 'menu.date': 1 });

export const getRestaurantModel = (connection: import('mongoose').Connection): Model<RestaurantDocument> =>
  connection.model<RestaurantDocument>('Restaurant', restaurantSchema);
