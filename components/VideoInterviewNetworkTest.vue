<template>
  <div>
    <div :class="connectionClass" class="flex items-center gap-2" @click="startTest">
      <span class="flex aspect-square w-10 cursor-pointer items-center justify-center rounded-full bg-primary-500">
        <BaseIcon class="text-xl text-white ph-wifi-high" />
      </span>
      {{ connectionQuality ? $t(`videoInterview.desktop.network.${connectionQuality}`) : '' }}
    </div>
  </div>
</template>

<script setup lang="ts">
import axios from 'axios'

const connectionQuality = ref('')
const connectionClass = ref('')

const startTest = async () => {
  connectionQuality.value = 'calculating'
  connectionClass.value = ''
  const startTime = performance.now()

  try {
    const response = await axios.get('/mp3/check.mp3', { responseType: 'blob' })
    const endTime = performance.now()

    const downloadTime = endTime - startTime
    const bitsLoaded = response.data.size * 8
    const bitsPerMillisecond = bitsLoaded / downloadTime
    const speedMbps = bitsPerMillisecond / 10000 // convert to megabyte per second
    const connectionSpeed = speedMbps
    if (connectionSpeed < 3) {
      connectionQuality.value = 'poor'
      connectionClass.value = 'text-red-500'
    } else if (connectionSpeed >= 3 && connectionSpeed <= 5) {
      connectionQuality.value = 'fair'
      connectionClass.value = 'text-primary-500'
    } else {
      connectionQuality.value = 'good'
      connectionClass.value = 'text-secondary-500'
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

startTest()
</script>
