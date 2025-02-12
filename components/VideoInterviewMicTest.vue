<template>
  <div class="w-fit overflow-hidden rounded-full border border-primary-500" @click="testMic">
    <div
      class="flex aspect-square w-10 items-center justify-center bg-primary-500 cursor-pointer"
      :style="`clip-path: inset(${100 - soundLevel}% 0 0 0)`"
    >
      <BaseIcon class="text-xl text-white ph-microphone"></BaseIcon>
    </div>
  </div>
</template>

<script setup lang="ts">
const soundLevel = ref(100)
let micTestIntervalId: NodeJS.Timeout
let audioContext: AudioContext, analyserNode: AnalyserNode
const [micTesting, toggleMicTesting] = useToggle()

const testMic = async () => {
  toggleMicTesting()
  if (micTesting.value) {
    audioContext = new AudioContext()
    const audioInput = audioContext.createMediaStreamSource(await navigator.mediaDevices.getUserMedia({ audio: true }))
    analyserNode = audioContext.createAnalyser()
    audioInput.connect(analyserNode)
    micTestIntervalId = setInterval(updateSoundLevel, 10)
  } else {
    soundLevel.value = 100
    audioContext.close()
    clearInterval(micTestIntervalId)
  }
}

function updateSoundLevel() {
  const frequencyData = new Uint8Array(analyserNode.frequencyBinCount)
  analyserNode.getByteFrequencyData(frequencyData)
  const averageFrequency = frequencyData.reduce((sum, value) => sum + value, 0) / frequencyData.length
  soundLevel.value = averageFrequency
}
</script>
