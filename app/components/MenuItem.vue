<template>
  <div
    :class="{
      'border-l-2 border-cool-600 dark:border-cool-300 pl-2 -ml-2': showFilter && isFiltered,
      'opacity-50': showFilter && !isFiltered,
    }"
    class="mb-2 last:mb-0 flex flex-nowrap justify-between items-center"
  >
    <div>
      <h3 class="text-cool-800 dark:text-cool-200 text-balance break-normal">
        {{ item.name || $t('notAvailableForLanguage') }}
      </h3>
      <p v-if="item.diets?.length" class="text-[var(--ui-text-muted)] text-xs -mt-0.5">
        {{ item.diets }}
      </p>
    </div>
    <UPopover
      v-if="showIngredients"
      :label="$t('aria.ingredients')"
      mode="click"
    >
      <UButton
        :aria-label="$t('aria.ingredients')"
        class="p-0"
        color="neutral"
        icon="material-symbols:info"
        size="sm"
        variant="link"
      />
      <template #content>
        <div class="p-2 w-96 max-w-[90vw]">
          <p class="text-cool-800 dark:text-cool-300 text-sm whitespace-pre-line" v-html="item.ingredients" />
        </div>
      </template>
    </UPopover>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  item: MenuItem;
  isFiltered?: boolean;
  showFilter?: boolean;
}>();

// The source menus use HTML (bold/highlight) in the ingredients text, so it is rendered with v-html
const showIngredients = computed(() => {
  return !!props.item.ingredients
    && props.item.ingredients.length > 10
    && props.item.ingredients !== props.item.name;
});
</script>
