<template>
  <i
    class="iconify cursor-pointer text-4xl text-surface-400 prime-info-circle"
    v-tooltip.top="'Click here for an info video'"
    @click="isModalVisible = true"
  />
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
const props = defineProps<{
  videoName: string
}>()

const videoUrl = computed(() => {
  const lang = locale.value
  return `/videos/CU/${props.videoName}-${lang}.mp4`
})
</script>
