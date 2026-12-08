<template>
  <div v-show="menuItems.length">
    <USeparator size="sm">
      <h3 class="max-w-60 text-balance">
        {{ menu.name }}
      </h3>
    </USeparator>
    <MenuItem
      v-for="item in menuItems"
      :key="item.item.name"
      :is-filtered="item.isFiltered"
      :item="item.item"
      :show-filter="hasFilters && !filterHide"
    />
  </div>
</template>

<script setup lang="ts">
import { itemMatchesDiets } from '~~/shared/utils/diets';

const props = defineProps<{
  menu: MenuCategory;
}>();

const { config, hasFilters, method } = useFilterConfig();

const filterHide = computed(() => method.value === 'hide');
const filterHideLunch = computed(() => method.value === 'hideLunch');

const allItemsMatch = computed(() => {
  if (!hasFilters.value) return true;
  return props.menu.items.every(item => itemMatchesDiets(item.diets, config.value.filters));
});

const menuItems = computed(() => {
  return props.menu.items.map((item) => {
    return {
      item,
      isFiltered: itemMatchesDiets(item.diets, config.value.filters),
    };
  }).filter((i) => {
    // hideLunch: show all items if ALL match, show none if ANY doesn't match
    if (filterHideLunch.value && hasFilters.value) {
      return allItemsMatch.value;
    }
    // hide: show only matching items
    if (filterHide.value && hasFilters.value) {
      return i.isFiltered;
    }
    // highlight (or no filters): show all items
    return true;
  });
});
</script>
