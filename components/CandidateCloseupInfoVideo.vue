<template>
  <i class="iconify prime-info-circle cursor-pointer text-4xl text-surface-400" @click="isModalVisible = true" />
  <BaseDialog
    v-model:visible="isModalVisible"
    dismissableMask
    :style="{ width: '50vw' }"
    :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
  >
    <BaseCustomVideoPlayer showPlayIcon :videoUrl="videoUrl" />
  </BaseDialog>
</template>

<script setup lang="ts">
const isModalVisible = ref<boolean>(false)
const { locale } = useI18n()

const videoUrl = computed(() => {
  const lang = locale.value
  return `/_nuxt/assets/videos/CU/close-up-info-${lang}.mp4`
})
</script>
