<template>
  <USelectMenu
    v-model="selected"
    :search-input="false"
    :aria-label="$t('aria.language')"
    :icon="selected?.icon"
    :items="languageOptions"
  />
</template>

<script setup lang="ts">
import type { LocaleObject } from '@nuxtjs/i18n';

interface LanguageOption {
  id?: string;
  code: 'fi' | 'en';
  icon: string;
  label: string | undefined;
}

const { locale, locales, setLocale } = useI18n();

const languageOptions = computed<LanguageOption[]>(() => {
  return locales.value.map((locale: LocaleObject<'en' | 'fi'>) => ({
    id: locale.language,
    code: locale.code,
    icon: `circle-flags:${locale.language?.split('-')?.[1]!.toLowerCase()}`,
    label: locale.name,
  }));
});

const selected = computed({
  get() {
    return languageOptions.value.find(option => option.code === locale.value) || languageOptions.value[0];
  },
  set(value: LanguageOption) {
    setLocale(value.code);
  },
});
</script>
