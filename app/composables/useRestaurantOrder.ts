/**
 * Persisted display order of the restaurants, shared between the page and
 * the options menu. Initialised from the `order` cookie.
 */
export const useRestaurantOrder = () => {
  const orderCookie = useCookie<string[]>('order', { maxAge: 60 * 60 * 24 * 365 }); // 1 year

  const order = useState<string[]>('order', () => orderCookie.value ?? []);

  watch(order, () => {
    orderCookie.value = order.value;
  }, { deep: true });

  return { order };
};
