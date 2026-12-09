<template>
  <UTabs v-model="selected" :content="false" :items="items" />
</template>

<script setup lang="ts">
import { HELSINKI_TIMEZONE } from '~~/shared/utils/date';

const props = defineProps<{
  dates: Date[];
}>();

const date = useSelectedDate();
const menuLang = useMenuLang();

const items = computed(() => {
  return props.dates.map((date) => {
    return {
      label: date.toLocaleDateString(menuLang.value, {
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
