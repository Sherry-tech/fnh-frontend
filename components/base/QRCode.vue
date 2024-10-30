<template>
  <div v-if="qrcode" class="flex justify-center items-center bg-white rounded-lg border-2 border-gray-200">
    <img class="w-48 h-48" :src="qrcode" alt="qrcode">
  </div>
</template>

<script setup lang="ts">

import { useQRCode } from '@vueuse/integrations/useQRCode'

const props = defineProps<{
  url?: string
}>()

const qrcode = props.url ? useQRCode(props.url) : ''

</script>