<template>
  <div v-show="menuItems.length">
    <USeparator size="sm">
      <h3>
        <template v-for="(part, index) in menuNameParts" :key="index">
          {{ part }}
          <br v-if="index < menuNameParts.length - 1">
        </template>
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

const menuNameParts = computed(() => {
  const parts: string[] = [];
  const maxLength = 25;
  let currentPart = '';

  props.menu.name.split(' ').forEach((word) => {
    if ((currentPart + word).length <= maxLength) {
      currentPart += (currentPart ? ' ' : '') + word;
    }
    else {
      if (currentPart) parts.push(currentPart);
      currentPart = word;
    }
  });

  if (currentPart) parts.push(currentPart);
  return parts;
});
</script>
