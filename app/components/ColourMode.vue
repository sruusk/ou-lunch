<template>
  <div>
    <ClientOnly>
      <UButton
        :aria-label="$t('aria.colourMode')"
        :icon="isDark ? 'i-heroicons-moon-20-solid' : 'i-heroicons-sun-20-solid'"
        color="neutral"
        variant="ghost"
        @click="toggleDark"
      />
      <template #fallback>
        <div class="size-8" />
      </template>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
const colorMode = useColorMode();

const isDark = computed(() => colorMode.value === 'dark');

function toggleDark() {
  colorMode.preference = isDark.value ? 'light' : 'dark';
}
</script>
