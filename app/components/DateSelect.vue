<template>
  <UTabs v-model="selected" :content="false" :items="items" />
</template>

<script setup lang="ts">
import { HELSINKI_TIMEZONE } from '~~/shared/utils/date';

const props = defineProps<{
  dates: Date[];
}>();

const { locale } = useI18n();
const date = useSelectedDate();

const items = computed(() => {
  return props.dates.map((date) => {
    const lang = locale.value === 'en' ? 'en' : 'fi';
    return {
      label: date.toLocaleDateString(lang, {
        weekday: 'short',
        timeZone: HELSINKI_TIMEZONE,
      }),
      value: date.toISOString(),
    };
  });
});

const selected = computed({
  get() {
    return date.current.value.toISOString();
  },
  set(value: string) {
    date.setSelectedDate(new Date(value));
  },
});
</script>
