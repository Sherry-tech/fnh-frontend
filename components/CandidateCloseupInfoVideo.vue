<template>
  <i
    class="iconify cursor-pointer text-4xl text-surface-400 prime-info-circle"
    v-tooltip.top="$t('candidate.closeup.infoVideoTooltip')"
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
  videoName: 'close-up-info' | 'closeup-precire-video' | 'closeup-teleprompter-video'
}>()

const videoUrl = computed(() => {
  const lang = locale.value as 'en' | 'de' | 'es'

  const langcode = {
    en: 'english',
    de: 'german',
    es: 'spanish',
  }
  const names = {
    'close-up-info': 'dashboard',
    'closeup-precire-video': 'analysis',
    'closeup-teleprompter-video': 'script',
  }

  return `https://d1sge3z4c43rq6.cloudfront.net/close_up/${langcode[lang]}/CU_${names[props.videoName]}_${lang}.mp4`
})
</script>
