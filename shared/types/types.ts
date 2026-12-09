export interface RestaurantMeta {
  name: string;
  url: string;
  campus: string;
  city: string;
  provider: string;
  prices?: Price[];
  openingHours?: LunchWindow[];
  nonNormalOpeningHours?: NonNormalOpeningHours[];
}

export interface Restaurant extends RestaurantMeta {
  menu: Menu[];
}

export interface MenuItem {
  name: string;
  diets?: string;
  ingredients?: string;
}

export interface MenuCategory {
  name: string;
  items: MenuItem[];
}

export interface Menu {
  date: Date;
  en: MenuCategory[];
  fi: MenuCategory[];

  [key: string]: MenuCategory[] | Date;
}

export interface FilterConfig {
  filters: {
    vegan: boolean;
    eggFree: boolean;
    milkFree: boolean;
    glutenFree: boolean;
    lactoseFree: boolean;
    recommended: boolean;
    [key: string]: boolean;
  };
  method: 'highlight' | 'hide' | 'hideLunch';
}

export interface RestaurantFilter {
  city?: string | null;
  campus?: string | null;
}

export enum Provider {
  foodandco = 'Food&Co',
  compass = 'Compass Group',
  sodexo = 'Sodexo',
  uniresta = 'Uniresta',
  juvenes = 'Juvenes',
}

export interface Price {
  title_fi: string;
  title_en: string;
  student: string;
  staff: string;
  other: string;
}

export interface LunchWindow extends OpeningHours {
  day: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
}

export interface NonNormalOpeningHours extends OpeningHours {
  day: string;
}

interface OpeningHours {
  open: {
    hours: number;
    minutes: number;
  };
  close: {
    hours: number;
    minutes: number;
  };
}
