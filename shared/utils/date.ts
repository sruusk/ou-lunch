/**
 * All menu dates represent calendar days in Europe/Helsinki and are stored
 * as UTC midnight. These helpers keep every comparison and display consistent.
 */
export const HELSINKI_TIMEZONE = 'Europe/Helsinki';

/** Calendar day (YYYY-MM-DD) of the given instant in the Helsinki timezone. */
export const toHelsinkiDateKey = (date: Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: HELSINKI_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

/** True when both instants fall on the same calendar day in Helsinki. */
export const isSameHelsinkiDay = (a: Date, b: Date): boolean => toHelsinkiDateKey(a) === toHelsinkiDateKey(b);

/** Helsinki weekday (0 = Sunday ... 6 = Saturday) of the given instant. */
export const getHelsinkiWeekday = (date: Date): number => new Date(toHelsinkiDateKey(date)).getUTCDay();

/** Today as a UTC-midnight Date for the current Helsinki calendar day. */
export const todayInHelsinki = (): Date => new Date(toHelsinkiDateKey(new Date()));
