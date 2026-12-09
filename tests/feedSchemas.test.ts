import { describe, expect, it } from 'vitest';
import { compassWeekMenu, jamixMenus, powerestaMenus, sodexoWeeklyMenu } from '~~/server/utils/feedSchemas';

describe('feed schemas', () => {
  it('accepts a valid compass week menu', () => {
    const result = compassWeekMenu.safeParse({
      menus: [{
        date: '2026-12-09T00:00:00',
        menuPackages: [{
          name: 'Lounas',
          meals: [{ name: 'Kala', recipeId: 123, diets: ['Gluten free'] }],
        }],
      }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts a compass menu with no days (restaurant closed)', () => {
    expect(compassWeekMenu.safeParse({ menus: [] }).success).toBe(true);
  });

  it('rejects a compass menu with malformed days', () => {
    expect(compassWeekMenu.safeParse({ menus: [{ date: 42, menuPackages: [] }] }).success).toBe(false);
  });

  it('accepts a valid poweresta response', () => {
    const result = powerestaMenus.safeParse([{
      date: '2026-12-09',
      data: {
        mealOptions: [{
          names: [{ name: 'Lounas', language: 'fi' }],
          rows: [{
            names: [{ name: 'Keitto', language: 'fi' }],
            diets: [{ language: 'fi', dietShorts: ['G', 'M'] }],
            ingredients: [{ language: 'fi', ingredients: 'vesi, suola' }],
          }],
        }],
      },
    }]);
    expect(result.success).toBe(true);
  });

  it('accepts poweresta ingredients that are null', () => {
    const result = powerestaMenus.safeParse([{
      date: '2026-12-09',
      data: {
        mealOptions: [{
          names: [{ name: 'Lounas', language: 'fi' }],
          rows: [{
            names: [{ name: 'Keitto', language: 'fi' }],
            diets: [],
            ingredients: [{ language: 'fi', ingredients: null }],
          }],
        }],
      },
    }]);
    expect(result.success).toBe(true);
  });

  it('accepts sodexo recipes with array ingredients', () => {
    const result = sodexoWeeklyMenu.safeParse({
      timeperiod: '7.12. - 13.12.',
      mealdates: [{
        date: 'Maanantai',
        courses: {
          1: {
            category: 'Kasvislounas',
            title_fi: 'Kasviskroketteja',
            title_en: 'Vegetable croquettes',
            dietcodes: 'G, M',
            recipes: { 1: { name: 'Kroketteja', ingredients: ['a', 'b'] } },
          },
        },
      }],
    });
    expect(result.success).toBe(true);
  });

  it('rejects sodexo menus without mealdates', () => {
    expect(sodexoWeeklyMenu.safeParse({ timeperiod: '7.12. - 13.12.', mealdates: [] }).success).toBe(false);
  });

  it('accepts a valid jamix response', () => {
    const result = jamixMenus.safeParse([{
      menuTypes: [{
        menuTypeId: 111,
        menus: [{
          days: [{
            date: 20261209,
            mealoptions: [{ name: 'Lounas', menuItems: [{ name: 'Kala', diets: 'G' }] }],
          }],
        }],
      }],
    }]);
    expect(result.success).toBe(true);
  });

  it('rejects jamix responses that are not an array (e.g. XML error pages)', () => {
    expect(jamixMenus.safeParse({ error: 'xml' }).success).toBe(false);
  });
});
