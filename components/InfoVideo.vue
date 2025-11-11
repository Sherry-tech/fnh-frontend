<template>
  <i
    class="iconify cursor-pointer text-2xl text-surface-400 prime-info-circle"
    v-tooltip.top="'Click here for an info video'"
    @click="isModalVisible = true"
  />
  <BaseDialog
    v-model:visible="isModalVisible"
    dismissableMask
    :style="{ width: '50vw' }"
    :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
  >
    <BaseVideoPlayer showPlayIcon :videoUrl="videoUrl" />
  </BaseDialog>
</template>

<script setup lang="ts">
const isModalVisible = ref<boolean>(false)
const { locale } = useI18n()
const props = defineProps<{
  videoName: string
}>()

const videoUrl = computed(() => {
  const lang = locale.value as 'en' | 'de' | 'es'
  return `https://d1sge3z4c43rq6.cloudfront.net/intro_video/${props.videoName}_${lang}.mp4`
})
</script>
