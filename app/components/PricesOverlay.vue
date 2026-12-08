<template>
  <UModal :open="open" @update:open="$emit('update:open', $event)">
    <template #content>
      <div class="p-8" tabindex="0">
        <h3 class="text-2xl font-bold">
          {{ $t('restaurant.prices') }}
        </h3>
        <UTable :columns="columns" :data="prices" class="my-3" />
        <UAlert
          :description="$t('restaurant.disclaimer')"
          icon="ion:information-circle-outline"
        />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const props = defineProps<{
  menu: RestaurantMeta;
  open?: boolean;
}>();

defineEmits(['update:open']);

const { t } = useI18n();
const menuLang = useMenuLang();

const prices = computed(() => props.menu.prices?.map((price) => {
  return {
    title: menuLang.value === 'en' ? price.title_en : price.title_fi,
    student: price.student,
    staff: price.staff,
    other: price.other,
  };
}));

const columns = computed(() => [
  {
    accessorKey: 'title',
    header: '',
  },
  {
    accessorKey: 'student',
    header: t('restaurant.student'),
  },
  {
    accessorKey: 'staff',
    header: t('restaurant.staff'),
  },
  {
    accessorKey: 'other',
    header: t('restaurant.other'),
  },
]);
</script>
