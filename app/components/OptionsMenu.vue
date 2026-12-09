<template>
  <UPopover overlay>
    <UChip :show="hasFilters" inset size="md">
      <UButton
        :aria-label="$t('aria.filterOptions')"
        :ui="{ base: 'rounded-full' }"
        color="primary"
        icon="fluent:textbox-settings-20-filled"
        size="lg"
        variant="outline"
      />
    </UChip>
    <template #content>
      <div class="p-4 max-w-[90dvw]">
        <div class="mb-4 flex flex-wrap gap-4">
          <div class="flex flex-wrap gap-2 flex-col">
            <h3 class="text-lg">
              {{ $t('filters.filter') }}
            </h3>
            <UCheckbox
              v-for="(filter, index) in Object.keys(conf.filters)"
              :key="filter"
              v-model="conf.filters[filter]"
              :label="$t(`filters.${filter}`)"
              :tabindex="index ? undefined : 0"
              @keydown.enter="conf.filters[filter] = !conf.filters[filter]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <h3 class="text-lg">
              {{ $t('filters.method') }}
            </h3>
            <URadioGroup v-model="conf.method" :items="availableMethods" class="fieldset" />
          </div>
          <div class="flex flex-col gap-2">
            <h3 class="text-lg">
              {{ $t('filters.order') }}
            </h3>
            <Draggable v-if="order?.length" v-model="order">
              <transition-group name="flip-list" type="transition">
                <li
                  v-for="r in order"
                  :key="r"
                  class="list-group-item"
                  tabindex="0"
                  @keydown.up.prevent="orderUp(r)"
                  @keydown.down.prevent="orderDown(r)"
                >
                  {{ r }}
                </li>
              </transition-group>
            </Draggable>
          </div>
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import { VueDraggableNext as Draggable } from 'vue-draggable-next';

const { t } = useI18n();

const { config: conf, hasFilters } = useFilterConfig();
const { order } = useRestaurantOrder();

const availableMethods = computed(() => [
  { value: 'highlight', label: t('filters.highlight') },
  { value: 'hide', label: t('filters.hide') },
  { value: 'hideLunch', label: t('filters.hideLunch') },
]);

function orderUp(r: string) {
  const index = order.value.indexOf(r);
  if (index > 0) {
    order.value.splice(index - 1, 0, order.value.splice(index, 1)[0]!);
  }
}

function orderDown(r: string) {
  const index = order.value.indexOf(r);
  if (index < order.value.length - 1) {
    order.value.splice(index + 1, 0, order.value.splice(index, 1)[0]!);
  }
}
</script>

<style scoped>
.fieldset :deep(fieldset) {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/*noinspection CssUnusedSymbol*/
.flip-list-move {
  transition: transform 0.5s;
}

.list-group-item {
  cursor: move;
}
</style>
