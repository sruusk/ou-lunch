import type { Menu, Restaurant } from '~~/shared/types/types';

export type RestaurantDocument = Omit<Restaurant, 'menu'> & {
  menu: Menu[];
};
