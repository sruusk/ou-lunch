<template>
  <h1 class="hidden">
    {{ $t('pageDescription') }}
  </h1>
  <UCard :ui="{ body: 'grow' }" class="flex flex-col min-h-dvh">
    <template #header>
      <PageHeader class="h-10" />
    </template>
    <div v-if="!noRestaurants" class="flex justify-center items-center flex-wrap mb-4 gap-5">
      <DateSelect :dates="dates" />
      <OptionsMenu />
    </div>
    <UContainer class="flex flex-wrap justify-center max-w-7xl" role="main">
      <UAlert
        v-if="noRestaurants"
        class="max-w-sm mt-36"
        :title="$t('noRestaurants')"
        :description="$t('noRestaurantsDescription')"
        icon="ion:information-circle-outline"
      />
      <RestaurantMenu
        v-for="restaurant in restaurants"
        :key="restaurant.name"
        :restaurant="restaurant"
      />
    </UContainer>
    <template #footer>
      <PageFooter class="h-10" />
    </template>
  </UCard>
</template>

<script setup lang="ts">
useSeoMeta({
  title: 'OUF',
  description: 'Oulu University lunch menus',
  ogImage: '/logo.png',
});

const { t } = useI18n();
const toast = useToast();

const { order } = useRestaurantOrder();
const selectedDate = useSelectedDate();

const campus = CAMPUSES.OULU.LINNANMAA;
const { data: apiRestaurants } = await useFetch<Restaurant[]>('/api/menu', {
  query: { city: campus.city, campus: campus.campus },
  key: 'restaurants',
  server: true,
  transform: (data) => {
    if (!order.value.length) {
      order.value = data.map(r => r.name);
    }
    return data.map((r) => {
      return {
        ...r,
        menu: r.menu.map((m) => {
          return {
            ...m,
            date: new Date(m.date),
          };
        }).filter((m) => {
          // Filter out closed restaurants
          if (!m.en.length) return false;
          if (!m.en[0]) return false;
          return !/closed/i.test(m.en[0].name);
        }),
      };
    });
  },
});

// Check for removed or added restaurants and add new ones to the end of the list
if (apiRestaurants.value) {
  const names = apiRestaurants.value.map(r => r.name);
  const newItems = names.filter(i => !order.value.includes(i)) as string[];
  const removedItems = order.value.filter(i => !names.includes(i));
  if (newItems.length) order.value.push(...newItems);
  if (removedItems.length) order.value = order.value.filter(i => !removedItems.includes(i));
}

const restaurants = computed<Restaurant[]>(() => {
  if (!apiRestaurants.value) return [];
  return apiRestaurants.value
    .filter(r => r.menu.length)
    .sort((a, b) => order.value.indexOf(a.name) - order.value.indexOf(b.name));
});

const dates = computed<Date[]>(() => {
  if (!restaurants.value.length) return [];
  const dates = new Set<string>();
  restaurants.value.forEach((r) => {
    r.menu.forEach((m) => {
      if (m.fi?.length)
        dates.add(toHelsinkiDateKey(m.date));
    });
  });
  return Array.from(dates)
    .map(d => new Date(d))
    .sort((a, b) => a.getTime() - b.getTime())
    .slice(0, 6);
});

const noRestaurants = computed(() => !restaurants.value.some(r => r.menu.some(m => m.fi.length)));

watch(dates, (dateArray) => {
  const selected = toHelsinkiDateKey(selectedDate.current.value);
  if (!dateArray.map(d => toHelsinkiDateKey(d)).includes(selected)) {
    selectedDate.setSelectedDate(dateArray[0]!);
  }
});

useHead({
  titleTemplate: titleChunk => (titleChunk ? `${titleChunk} - ${t('title')}` : t('title')),
});

const selected = toHelsinkiDateKey(selectedDate.current.value);
if (!dates.value.map(d => toHelsinkiDateKey(d)).includes(selected)) {
  selectedDate.setSelectedDate(dates.value[0]!);
}

onMounted(() => {
  if (!restaurants.value.length) {
    toast.add({
      title: t('fetchError'),
      description: t('fetchErrorDescription'),
      color: 'error',
      icon: 'ion:information-circle-outline',
    });
  }
  umTrackView();
});
</script>
