import type { FilterConfig } from '~~/shared/types/types';

export const defaultFilterConfig = (): FilterConfig => ({
  filters: {
    vegan: false,
    eggFree: false,
    milkFree: false,
    glutenFree: false,
    lactoseFree: false,
    recommended: false,
  },
  method: 'highlight',
});

/**
 * Dietary filters and the method used to apply them, persisted in the
 * `config` cookie. Single source of truth for every component.
 */
export const useFilterConfig = () => {
  const configCookie = useCookie<FilterConfig>('config', { maxAge: 60 * 60 * 24 * 365 }); // 1 year

  const config = useState<FilterConfig>('config', () => configCookie.value ?? defaultFilterConfig());

  watch(config, () => {
    configCookie.value = config.value;
  }, { deep: true });

  const hasFilters = computed(() => Object.values(config.value.filters).some(v => v));
  const method = computed(() => config.value.method);

  return { config, hasFilters, method };
};
