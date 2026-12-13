import type { z } from 'zod';
import { sodexoWeeklyMenu } from './feedSchemas';

interface SodexoRestaurant {
  map?: (menus: Menu[]) => Menu[];
  meta: RestaurantMeta;
  id: string;
}

const restaurants: SodexoRestaurant[] = [
  // {
  //   id: '111',
  //   meta: {
  //     name: 'Hertsi',
  //     url: 'https://www.sodexo.fi/ravintolat/ravintola-hertsi',
  //     provider: Provider.sodexo,
  //     ...CAMPUSES.TAMPERE.HERVANTA,
  //   },
  // },
  {
    id: '3305493',
    meta: {
      name: 'Hilla ja Mustikka',
      url: 'https://www.sodexo.fi/ravintolat/ravintolat-hilla-ja-mustikka',
      provider: Provider.sodexo,
      ...CAMPUSES.OULU.LINNANMAA,
      openingHours: [
        ...[1, 2, 3, 4, 5].map(day => ({
          day,
          open: { hours: 10, minutes: 30 },
          close: { hours: 14, minutes: 0 },
        })),
      ] satisfies LunchWindow[],
    },
    map: (menus: Menu[]): Menu[] => {
      // Map the menu items to the desired format
      const titlerx = /(.*)(?:\(|^)/;
      return menus.map(menu => ({
        ...menu,
        en: menu.en.map((category) => {
          const name = category.name.match(titlerx)?.[1] || category.name;
          return { ...category, name };
        }),
        fi: menu.fi.map((category) => {
          const name = category.name.match(titlerx)?.[1] || category.name;
          return { ...category, name };
        }),
      }));
    },
  },
];

const getRestaurant = async (restaurant: SodexoRestaurant): Promise<RestaurantMeta & { menu: Menu[] }> => {
  try {
    const menu = formatMenu(await getRestaurantMenu(restaurant.id));
    return { ...restaurant.meta, menu: restaurant.map ? restaurant.map(menu) : menu };
  }
  catch (err) {
    console.error('Error getting menu for', restaurant.meta.name, err);
    throw new Error('Failed to get restaurant menu', { cause: err });
  }
};

const getRestaurantMenu = async (restaurantId: string): Promise<z.infer<typeof sodexoWeeklyMenu>> => {
  const response = await fetch(`https://www.sodexo.fi/ruokalistat/output/weekly_json/${restaurantId}`);
  return sodexoWeeklyMenu.parse(await response.json());
};

const formatMenu = (menu: z.infer<typeof sodexoWeeklyMenu>): Menu[] => {
  const mondayParts = menu.timeperiod.split(' - ')[0]!.split('.');
  mondayParts.pop();
  mondayParts.push(new Date().getFullYear().toString());
  mondayParts.reverse();
  const monday = new Date(Date.UTC(parseInt(mondayParts[0]!), parseInt(mondayParts[1]!) - 1, parseInt(mondayParts[2]!)));

  const dayOffset: { [key: string]: number } = {
    Maanantai: 0,
    Tiistai: 1,
    Keskiviikko: 2,
    Torstai: 3,
    Perjantai: 4,
    Lauantai: 5,
    Sunnuntai: 6,
  };

  return menu.mealdates.map((day) => {
    const langCategories = (lang: 'en' | 'fi'): MenuCategory[] => Object.values(day.courses).map((course) => {
      return {
        name: course.category,
        items: [
          {
            name: course[`title_${lang}`],
            diets: course.dietcodes,
            ingredients: Object.values(course.recipes)
              .map((recipe) => {
                if (!recipe.ingredients) return undefined;
                const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients.join(', ') : recipe.ingredients;
                return `${recipe.name} (${ingredients})\n`;
              })
              .filter((i): i is string => !!i)
              .join('')
              .trim(),
          },
        ],
      };
    });

    const date = new Date(monday);
    date.setDate(date.getDate() + (dayOffset[day.date] ?? 0));

    return {
      date,
      en: langCategories('en'),
      fi: langCategories('fi'),
    };
  });
};

const getAllRestaurants = async (): Promise<(RestaurantMeta & { menu: Menu[] })[]> => {
  return await Promise.all(restaurants.map(getRestaurant));
};

export const sodexoProvider: MenuProvider = {
  name: 'Sodexo',
  fetchMenus: getAllRestaurants,
};
