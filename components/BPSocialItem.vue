<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  icon: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
})

const iconClass = computed(() => {
  const platform = props.icon.toLowerCase()
  switch (platform) {
    case 'youtube':
      return 'fa6-brands-youtube'
    case 'twitter':
      return 'fa6-brands-square-x-twitter'
    case 'x (formerly twitter)':
      return 'fa6-brands-square-x-twitter'
    case 'facebook':
      return 'fa6-brands-facebook'
    case 'instagram':
      return 'fa6-brands-instagram'
    case 'tiktok':
      return 'fa6-brands-tiktok'
    case 'linkedin':
      return 'fa6-brands-linkedin'
    default:
      return ''
  }
})
</script>

<template>
  <a :href="url" target="_blank" rel="noopener noreferrer">
    <BaseIcon :class="`text-2xl text-secondary-500 ${iconClass}`" />
  </a>
</template>
