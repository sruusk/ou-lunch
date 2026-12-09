import { z } from 'zod';

/**
 * Zod schemas for the raw menu feed responses.
 *
 * These validate the shape of what the restaurant APIs actually return, at
 * the boundary. Malformed or unexpected data is rejected here with a clear
 * error instead of being silently written to the database as garbage.
 */

/** Helper: a non-empty array with a specific error label. */
const arrayOf = <T extends z.ZodTypeAny>(schema: T, name: string) =>
  z.array(schema, { error: `Expected a non-empty array of ${name}` }).min(1, `Expected at least one ${name}`);

// --- Compass (Food & Co) ----------------------------------------------------

const compassMeal = z.object({
  name: z.string(),
  recipeId: z.number(),
  diets: z.array(z.string()).default([]),
});

const compassMenuPackage = z.object({
  name: z.string(),
  meals: arrayOf(compassMeal, 'meals'),
});

const compassDay = z.object({
  date: z.string(),
  menuPackages: arrayOf(compassMenuPackage, 'menu packages'),
});

export const compassWeekMenu = z.object({
  // An empty menus array is legitimate (e.g. the restaurant is closed that week)
  menus: z.array(compassDay),
});

// --- Poweresta (Uniresta / Health2Organic) ----------------------------------

const powerestaNamed = z.object({
  name: z.string(),
  language: z.string(),
});

const powerestaRow = z.object({
  names: z.array(powerestaNamed),
  diets: z.array(z.object({
    language: z.string(),
    dietShorts: z.array(z.string()).optional(),
  })).default([]),
  ingredients: z.array(z.object({
    language: z.string(),
    ingredients: z.string().nullish(),
  })).default([]),
});

const powerestaMealOption = z.object({
  names: z.array(powerestaNamed),
  rows: z.array(powerestaRow),
});

const powerestaDay = z.object({
  date: z.string(),
  data: z.object({
    mealOptions: z.array(powerestaMealOption),
  }),
});

export const powerestaMenus = z.array(powerestaDay);

// --- Sodexo ------------------------------------------------------------------

const sodexoCourse = z.object({
  category: z.string(),
  title_fi: z.string(),
  title_en: z.string(),
  dietcodes: z.string().optional(),
  recipes: z.record(z.string(), z.object({
    name: z.string().optional(),
    ingredients: z.union([z.string(), z.array(z.string())]).optional(),
  }).passthrough()).default({}),
});

const sodexoDay = z.object({
  date: z.string(),
  courses: z.record(z.string(), sodexoCourse),
});

export const sodexoWeeklyMenu = z.object({
  timeperiod: z.string(),
  mealdates: arrayOf(sodexoDay, 'mealdates'),
});

// --- Jamix -------------------------------------------------------------------

const jamixMenuItem = z.object({
  name: z.string(),
  diets: z.string().optional(),
  ingredients: z.string().optional(),
});

const jamixMealOption = z.object({
  name: z.string(),
  menuItems: arrayOf(jamixMenuItem, 'menu items'),
});

const jamixDay = z.object({
  date: z.number(),
  mealoptions: arrayOf(jamixMealOption, 'meal options'),
});

const jamixMenuType = z.object({
  menuTypeId: z.number(),
  menus: z.array(z.object({
    days: arrayOf(jamixDay, 'days'),
  })),
});

export const jamixMenus = z.array(z.object({
  menuTypes: arrayOf(jamixMenuType, 'menu types'),
}));
