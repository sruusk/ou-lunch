/* eslint-disable @typescript-eslint/no-explicit-any */
import { getHelsinkiWeekday, toHelsinkiDateKey } from '~~/shared/utils/date';
import { compassWeekMenu } from './feedSchemas';

interface CompassRestaurant {
  costCenter: string;
  meta: RestaurantMeta;
}

const restaurants: CompassRestaurant[] = [
  // {
  //   costCenter: '0812',
  //   meta: {
  //     name: 'Reaktori',
  //     url: 'https://www.compass-group.fi/ravintolat-ja-ruokalistat/foodco/kaupungit/tampere/reaktori/',
  //     provider: Provider.foodandco,
  //     ...CAMPUSES.TAMPERE.HERVANTA,
  //   },
  // },
  // {
  //   costCenter: '0351',
  //   meta: {
  //     name: 'Silvia',
  //     url: 'https://www.compass-group.fi/ravintolat-ja-ruokalistat/foodco/kaupungit/pori/silvia/',
  //     provider: Provider.foodandco,
  //     ...CAMPUSES.PORI.SAMK,
  //   },
  // },
];

const getRestaurant = async (restaurant: CompassRestaurant): Promise<Restaurant> => {
  const now = new Date();
  // Weekdays are computed in the Helsinki timezone so that local evenings don't shift the date
  const day = getHelsinkiWeekday(now);
  // Monday of the current week (Sunday = 0, Monday = 1, ...)
  const thisMonday = new Date(toHelsinkiDateKey(now));
  thisMonday.setUTCDate(thisMonday.getUTCDate() - ((day + 6) % 7));
  const nextMonday = new Date(thisMonday);
  nextMonday.setUTCDate(nextMonday.getUTCDate() + 7);
  const thisMondayStr = toHelsinkiDateKey(thisMonday);
  const nextMondayStr = toHelsinkiDateKey(nextMonday);

  try {
    const thisWeekFi = await getWeeklyMenu(restaurant, thisMondayStr, 'fi');
    const thisWeekEn = await getWeeklyMenu(restaurant, thisMondayStr, 'en');
    const nextWeekFi = await getWeeklyMenu(restaurant, nextMondayStr, 'fi');
    const nextWeekEn = await getWeeklyMenu(restaurant, nextMondayStr, 'en');

    return {
      ...restaurant.meta,
      menu: [
        ...thisWeekFi.map(day => ({
          date: day.date,
          fi: day.fi,
          en: thisWeekEn.find(d => d.date.getTime() === day.date.getTime())?.en || [],
        })),
        ...nextWeekFi.map(day => ({
          date: day.date,
          fi: day.fi,
          en: nextWeekEn.find(d => d.date.getTime() === day.date.getTime())?.en || [],
        })),
      ],
    };
  }
  catch (err) {
    console.error('Error getting weekly menu for', restaurant.meta.name, err);
    return { ...restaurant.meta, menu: [] };
  }
};

const getWeeklyMenu = async (restaurant: CompassRestaurant, date: string, lang: string): Promise<Menu[]> => {
  const res = await fetch(`https://www.compass-group.fi/menuapi/week-menus?costCenter=${restaurant.costCenter}&date=${date}&language=${lang}`).then(res => res.json());
  const parsed = compassWeekMenu.parse(res);
  const menu = formatMenu(parsed, lang);
  for (const day of menu) {
    for (const meal of day[lang]) {
      for (const item of meal.items) {
        if (item.ingredients) {
          item.ingredients = await getIngredients(item.ingredients, lang);
        }
        else delete item.ingredients;
      }
    }
  }
  return menu;
};

const formatMenu = (menu: any, lang: string) => {
  return menu.menus.map((day: any) => {
    const date = new Date(day.date);
    const o: { [key: string]: any } = { date: new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())) };
    o[lang] = day.menuPackages.map((menu: any) => ({
      name: menu.name,
      items: menu.meals.map((item: any) => ({
        name: item.name.trim(),
        diets: item.diets.join(', '),
        ingredients: item.recipeId || 0,
      })),
    })).filter((menu: MenuCategory) => menu.items.length > 0);
    return o;
  });
};

const getIngredients = (recipeId: number, lang: string): Promise<string> => {
  return fetch(`https://www.compass-group.fi/menuapi/recipes/${recipeId}?language=${lang}`)
    .then(res => res.json())
    .then(res => res.ingredientsCleaned);
};

const getAllRestaurants = async (): Promise<(RestaurantMeta & { menu: Menu[] })[]> => {
  const menus = await Promise.all(restaurants.map(getRestaurant));
  return menus.flat();
};

export const compassProvider: MenuProvider = {
  name: 'Compass',
  fetchMenus: getAllRestaurants,
};
