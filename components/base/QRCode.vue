<template>
  <div v-if="qrcode" class="relative flex items-center justify-center rounded-lg border-2 border-gray-200 bg-white">
    <div
      v-if="download"
      class="absolute h-full w-full"
      @mouseenter="showDownload = true"
      @mouseleave="showDownload = false"
    >
      <div class="z-10 hidden h-full w-full backdrop-blur-sm" :class="{ '!block': showDownload }">
        <div class="flex h-full items-center justify-evenly">
          <a :href="qrcode" download="jobcode_qr_code.png"
            ><BaseIcon class="cursor-pointer text-4xl text-primary-500 prime-download"
          /></a>
        </div>
      </div>
    </div>
    <img class="h-48 w-48" :src="qrcode" alt="qrcode" />
  </div>
</template>

<script setup lang="ts">
import { useQRCode } from '@vueuse/integrations/useQRCode'
const showDownload = ref<boolean>(false)

const props = withDefaults(
  defineProps<{
    url?: string
    download?: boolean
  }>(),
  {
    url: '',
    download: false,
  },
)

const qrcode = props.url ? useQRCode(props.url) : ''
</script>
