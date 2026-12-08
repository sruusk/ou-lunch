<template>
  <UApp :locale="uiLocales[locale]">
    <NuxtPwaManifest />
    <NuxtRouteAnnouncer />
    <NuxtPage />
    <UToaster />
  </UApp>
</template>

<script setup lang="ts">
import * as uiLocales from '@nuxt/ui/locale';

const { locale } = useI18n();

useHead({
  htmlAttrs: {
    lang: computed(() => uiLocales[locale.value].code),
    dir: computed(() => uiLocales[locale.value].dir),
  },
});
</script>
