import { todayInHelsinki } from '~~/shared/utils/date';

/**
 * The menu date currently selected in the UI. Stored in Nuxt state so it is
 * created per-request on the server instead of leaking across requests.
 */
export const useSelectedDate = () => {
  const current = useState<Date>('selectedDate', () => todayInHelsinki());

  const setSelectedDate = (date: Date) => {
    current.value = date;
  };

  return {
    current: readonly(current),
    setSelectedDate,
  };
};
