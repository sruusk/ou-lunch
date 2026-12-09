<template>
  <UCard v-show="menus?.length" class="my-2 mx-2 min-h-full md:max-w-80 max-w-md w-full">
    <template #header>
      <div class="flex justify-between items-center">
        <ULink
          :aria-label="`${$t('aria.open')} ${restaurant.name} ${$t('aria.page')}`"
          :external="true"
          :to="restaurant.url"
          class="capitalize text-xl text-blue-800 font-semibold dark:text-blue-200 whitespace-nowrap"
          target="_blank"
        >
          {{ restaurant.name }}
        </ULink>
        <UDropdownMenu :items="items">
          <UButton
            :aria-label="$t('aria.restaurantInfo')"
            color="neutral"
            trailing-icon="material-symbols:menu-rounded"
            variant="ghost"
          />
        </UDropdownMenu>
        <PricesOverlay v-model:open="showPrices" :menu="restaurant" />
      </div>
      <div class="h-0 w-full flex justify-center">
        <div
          v-if="openingHours"
          :class="{ 'border-yellow-600!': nonNormalOpeningHours }"
          class="h-fit w-fit bottom-0 right-0 translate-y-1/2 flex
          border rounded px-1 -mt-0.5 border-muted bg-default"
        >
          <p class="text-cool-600 dark:text-cool-400 text-xs whitespace-nowrap flex">
            {{ openingHours.open.hours }}:{{ openingHours.open.minutes.toString().padStart(2, '0') }}
            -
            {{ openingHours.close.hours }}:{{ openingHours.close.minutes.toString().padStart(2, '0') }}
          </p>
        </div>
        <UPopover
          v-if="nonNormalOpeningHours"
          :label="$t('aria.nonNormalOpeningHours')"
          mode="click"
        >
          <UButton
            :aria-label="$t('aria.nonNormalOpeningHours')"
            class="translate-y-[150%]"
            color="warning"
            icon="iconoir:warning-circle-solid"
            size="xs"
            variant="link"
          />
          <template #content>
            <div class="w-96 max-w-[90vw]">
              <UAlert
                :description="$t('restaurant.openingHoursDisclaimer')"
                icon="iconoir:warning-circle-solid"
                type="warning"
              />
            </div>
          </template>
        </UPopover>
      </div>
    </template>
    <template v-if="menus?.length">
      <div
        v-for="menu in menus"
        :key="menu.name"
        class="first:-mt-2 mt-3"
      >
        <MenuVariant :menu="menu" />
      </div>
    </template>
    <div v-else>
      <p class="text-cool-600 dark:text-cool-400">
        {{ $t('noMenu') }}
      </p>
    </div>
  </UCard>
  <DevOnly v-if="!menus?.length">
    <UCard class="my-2 mx-2 min-h-full md:max-w-80 max-w-md w-full">
      <h3>{{ restaurant.name }}</h3>
      <br>
      {{ $t('noMenu') }}
      <br>
      <UAlert
        class="mt-5"
        description="This restaurant is hidden in production mode"
        icon="ion:information-circle-outline"
        type="info"
      />
    </UCard>
  </DevOnly>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui/components/DropdownMenu.vue';
import { getHelsinkiWeekday, isSameHelsinkiDay } from '~~/shared/utils/date';

const props = defineProps<{
  restaurant: Restaurant;
}>();

const { t } = useI18n();
const menuLang = useMenuLang();

const date = useSelectedDate();

const showPrices = ref(false);

const menus = computed<MenuCategory[] | undefined>(() => {
  const day = props.restaurant.menu.find(menu => isSameHelsinkiDay(menu.date, date.current.value));
  if (!day) return undefined;
  // Find the category list for the active language and drop empty categories
  return day[menuLang.value]?.filter(category => category.items.length);
});

const items = computed<DropdownMenuItem[][]>(() => {
  return [
    [{
      label: props.restaurant.provider,
      icon: 'ion:restaurant-outline',
      type: 'label',
    }], [{
      label: t('restaurant.openPage'),
      icon: 'material-symbols:arrow-circle-right-outline-rounded',
      to: props.restaurant.url,
      target: '_blank',
    }, {
      label: t('restaurant.prices'),
      icon: 'material-symbols:euro',
      disabled: !props.restaurant.prices?.length,
      type: 'link',
      onSelect: () => showPrices.value = !showPrices.value,
    }],
  ];
});

const openingHours = computed<LunchWindow | NonNormalOpeningHours | undefined>(() => {
  if (!props.restaurant.openingHours) return;
  const today = getHelsinkiWeekday(date.current.value);
  const nonNormal = nonNormalOpeningHours.value;
  if (nonNormal) {
    return nonNormal;
  }
  return props.restaurant.openingHours.find(oh => oh.day === today);
});

const nonNormalOpeningHours = computed<NonNormalOpeningHours | undefined>(() => {
  const today = getHelsinkiWeekday(date.current.value);
  return props.restaurant.nonNormalOpeningHours?.find(oh => getHelsinkiWeekday(new Date(oh.day)) === today);
});
</script>
