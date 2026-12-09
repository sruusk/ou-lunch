/**
 * Returns the Finnish (ISO 8601) week number for a date.
 *
 * Finnish week numbering follows ISO 8601: weeks start on Monday and week 1
 * is the week containing the first Thursday of the year. The calculation is
 * done in UTC to avoid local-timezone offsets shifting the date across a
 * year boundary (which made the previous implementation return the wrong
 * week for dates in early January).
 */
export const getWeekNumber = (date: Date): number => {
  // Work on a UTC copy so the day-of-week and year are unambiguous.
  const tempDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

  // Set to the Thursday of the current ISO week (Monday-start weeks).
  // getUTCDay() is 0 for Sunday; map it to 7 so the week ends on Sunday.
  const dayNumber = tempDate.getUTCDay() || 7;
  tempDate.setUTCDate(tempDate.getUTCDate() + 4 - dayNumber);

  // First day of the (Thursday-adjusted) ISO year, in UTC.
  const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(), 0, 1));

  // Whole weeks between the year start and the Thursday of this week.
  return Math.ceil((((tempDate.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};
