/**
 * The menu data language ('en' | 'fi') derived from the active i18n locale.
 * Any locale that isn't English falls back to Finnish, matching the
 * restaurant data which only has English and Finnish variants.
 */
export const useMenuLang = () => {
  const { locale } = useI18n();
  return computed<'en' | 'fi'>(() => locale.value === 'en' ? 'en' : 'fi');
};
