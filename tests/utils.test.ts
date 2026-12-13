import { describe, expect, it } from 'vitest';
import { itemMatchesDiets } from '~~/shared/utils/diets';
import { getHelsinkiWeekday, isSameHelsinkiDay, toHelsinkiDateKey, todayInHelsinki } from '~~/shared/utils/date';
import { getWeekNumber } from '~~/server/utils/helpers';
import { getDbConnectionOptions } from '~~/server/utils/mongodb';

describe('itemMatchesDiets', () => {
  it('matches when no filters are enabled', () => {
    expect(itemMatchesDiets(undefined, {})).toBe(false); // no diets at all
    expect(itemMatchesDiets('Vegan', { vegan: false })).toBe(true);
  });

  it('matches vegan filter by word or code', () => {
    expect(itemMatchesDiets('Vegan', { vegan: true })).toBe(true);
    expect(itemMatchesDiets('VEG', { vegan: true })).toBe(true);
    expect(itemMatchesDiets('Vegetarian', { vegan: true })).toBe(false);
    expect(itemMatchesDiets('Gluten free, Vegan', { vegan: true })).toBe(true);
  });

  it('requires all enabled filters to match', () => {
    expect(itemMatchesDiets('Gluten free, Vegan', { vegan: true, glutenFree: true })).toBe(true);
    expect(itemMatchesDiets('Gluten free', { vegan: true, glutenFree: true })).toBe(false);
  });

  it('matches milk free and lactose free', () => {
    expect(itemMatchesDiets('Milk free', { milkFree: true })).toBe(true);
    expect(itemMatchesDiets('Lactose free', { lactoseFree: true })).toBe(true);
    expect(itemMatchesDiets('Low lactose', { lactoseFree: true })).toBe(true);
    expect(itemMatchesDiets('M', { milkFree: true })).toBe(true);
    expect(itemMatchesDiets('L', { lactoseFree: true })).toBe(true);
  });

  it('matches egg free and recommended', () => {
    expect(itemMatchesDiets('Mu', { eggFree: true })).toBe(true);
    expect(itemMatchesDiets('G*, M*', { recommended: true })).toBe(true);
    expect(itemMatchesDiets('G', { recommended: true })).toBe(false);
  });
});

describe('date helpers', () => {
  it('formats Helsinki date keys ignoring UTC midnight storage', () => {
    // Stored as UTC midnight for a Helsinki calendar day
    expect(toHelsinkiDateKey(new Date('2026-12-09T00:00:00.000Z'))).toBe('2026-12-09');
    // Same instant viewed from Helsinki local time (UTC+2 in winter)
    expect(toHelsinkiDateKey(new Date('2026-12-09T01:00:00.000Z'))).toBe('2026-12-09');
    expect(toHelsinkiDateKey(new Date('2026-12-08T22:30:00.000Z'))).toBe('2026-12-09');
  });

  it('compares days in Helsinki time', () => {
    const a = new Date('2026-12-09T00:00:00.000Z');
    const b = new Date('2026-12-08T22:00:00.000Z');
    const c = new Date('2026-12-10T21:00:00.000Z');
    expect(isSameHelsinkiDay(a, b)).toBe(true); // same Helsinki day, different instants
    expect(isSameHelsinkiDay(a, c)).toBe(false); // c is Dec 10 in Helsinki
  });

  it('getHelsinkiWeekday is timezone independent', () => {
    // 2026-12-09 is a Wednesday
    expect(getHelsinkiWeekday(new Date('2026-12-09T00:00:00.000Z'))).toBe(3);
    // Late on Tuesday evening UTC is already Wednesday in Helsinki
    expect(getHelsinkiWeekday(new Date('2026-12-08T22:30:00.000Z'))).toBe(3);
  });

  it('todayInHelsinki returns UTC midnight of the Helsinki day', () => {
    const today = todayInHelsinki();
    expect(today.getUTCHours()).toBe(0);
    expect(today.getUTCMinutes()).toBe(0);
    expect(today.getTime() % 86400000).toBe(0);
  });
});

describe('getWeekNumber', () => {
  it('returns ISO-like week numbers', () => {
    // First day of 2026 is a Thursday, so week 1
    expect(getWeekNumber(new Date(2026, 0, 1))).toBe(1);
    // New Year's Eve 2026 (Wednesday) still week 1
    expect(getWeekNumber(new Date(2026, 11, 31))).toBe(53);
    // Mid-week check: 2026-12-09 is week 50
    expect(getWeekNumber(new Date(2026, 11, 9))).toBe(50);
  });

  it('handles the year boundary correctly (Finnish/ISO week numbering)', () => {
    // 2027-01-01 is a Friday; it belongs to ISO week 53 of 2026
    expect(getWeekNumber(new Date(2027, 0, 1))).toBe(53);
    // 2027-01-04 is the Monday of ISO week 1 of 2027
    expect(getWeekNumber(new Date(2027, 0, 4))).toBe(1);
    // 2027-01-10 is still week 1; 2027-01-11 (Monday) starts week 2
    expect(getWeekNumber(new Date(2027, 0, 10))).toBe(1);
    expect(getWeekNumber(new Date(2027, 0, 11))).toBe(2);
    // 2024-12-30 (Monday) is ISO week 1 of 2025 (first Thursday is 2025-01-02)
    expect(getWeekNumber(new Date(2024, 11, 30))).toBe(1);
    // 2023-01-01 (Sunday) belongs to ISO week 52 of 2022
    expect(getWeekNumber(new Date(2023, 0, 1))).toBe(52);
  });
});

describe('getDbConnectionOptions', () => {
  it('sets dbName when the URL has no database path', () => {
    expect(getDbConnectionOptions('mongodb://127.0.0.1:27017', 'ou-lunch')).toEqual({ dbName: 'ou-lunch' });
    expect(getDbConnectionOptions('mongodb://127.0.0.1:27017/', 'ou-lunch')).toEqual({ dbName: 'ou-lunch' });
    expect(getDbConnectionOptions('mongodb://root:secret@host:27017/?directConnection=true', 'ou-lunch')).toEqual({ dbName: 'ou-lunch' });
    expect(getDbConnectionOptions('mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true', 'ou-lunch')).toEqual({ dbName: 'ou-lunch' });
    expect(getDbConnectionOptions('mongodb://host1:27017,host2:27017/?replicaSet=rs0', 'ou-lunch')).toEqual({ dbName: 'ou-lunch' });
  });

  it('omits dbName when the URL already includes a database path', () => {
    expect(getDbConnectionOptions('mongodb://127.0.0.1:27017/custom-db', 'ou-lunch')).toEqual({});
    expect(getDbConnectionOptions('mongodb://root:secret@host:27017/custom-db?directConnection=true', 'ou-lunch')).toEqual({});
    expect(getDbConnectionOptions('mongodb+srv://user:pass@cluster.mongodb.net/custom-db?retryWrites=true', 'ou-lunch')).toEqual({});
    expect(getDbConnectionOptions('mongodb://host1:27017,host2:27017/custom-db?replicaSet=rs0', 'ou-lunch')).toEqual({});
  });

  it('omits dbName when configured dbName is empty', () => {
    expect(getDbConnectionOptions('mongodb://127.0.0.1:27017/?directConnection=true', '')).toEqual({});
  });
});
