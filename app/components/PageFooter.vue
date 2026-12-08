<template>
  <footer>
    <UContainer class="flex justify-between items-center">
      <div />
      <ULink
        :aria-label="$t('aria.source')"
        class="text-cool-600 dark:text-cool-400 flex items-center"
        target="_blank"
        to="https://github.com/sruusk/ou-lunch"
      >
        <UIcon class="w-10 h-10" name="grommet-icons:github" />
      </ULink>

      <UModal :close="false">
        <UButton
          :label="$t('footer.feedback')"
          color="primary"
          variant="soft"
        />
        <template #content>
          <div class="p-5 h-[900px] max-h-[80svh]">
            <iframe
              class="rounded-lg h-full"
              :src="feedbackFormUrl"
              style="border: none; max-width:100%; max-height:100vh"
              width="640px"
              :title="$t('footer.feedback')"
            />
          </div>
        </template>
      </UModal>
    </UContainer>
  </footer>
</template>

<script setup lang="ts">
const runtimeConfig = useRuntimeConfig();
const feedbackFormUrl = computed(() => runtimeConfig.public.feedbackFormUrl as string);
</script>
