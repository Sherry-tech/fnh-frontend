<template>
  <BaseDialog
    v-model:visible="isModalVisible"
    dismissableMask
    @hide="handleClose"
    :style="{ width: '60%' }"
    :breakpoints="{ '767px': '95%' }"
  >
    <div>
      <div
        v-for="(page, index) in closeup?.pages"
        class="border-1 relative mb-2 border-gray-500"
        :class="`page preview-page page${index + 1}`"
        :key="index.toString()"
      >
        <img :src="page" :alt="`closeup-image-${index + 1}`" />
        <BaseCustomVideoPlayer
          showPlayIcon
          :videoUrl="getRelevantVideoLink(index + 1)!"
          :posterImage="candidateDetails?.cProfilePic!"
          :customStyles="
            index + 1 == 1
              ? '!absolute left-[50%] -translate-x-1/2 top-[30%] !w-[41%] !h-[17%] rounded-2xl overflow-hidden'
              : '!absolute left-[14.25%] top-[32.2%] -translate-x-1/2 !w-[24%] !h-[29%] rounded-2xl overflow-hidden'
          "
        ></BaseCustomVideoPlayer>
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import CustomVideoPlayer from '~/components/base/CustomVideoPlayer.vue'

const candidateStore = useCandidateStore()
const { closeupPrivateDetails: closeup, candidateDetails } = storeToRefs(candidateStore)
console.log('closeup: ', closeup)
const props = defineProps<{
  preview: boolean
}>()
const emit = defineEmits(['closeDialog'])
const isModalVisible = ref<boolean>(props.preview)

console.log('props', props.preview)
watch(
  () => props.preview,
  newVal => {
    if (newVal) {
      isModalVisible.value = true
    }
  },
)

const getRelevantVideoLink = (index: number) => {
  if (closeup.value?.metruVideoCoverLetterPage === index) return closeup.value.metruVideoCoverLetter
  if (closeup.value?.metruVideoCVPage === index) return closeup.value?.metruVideoCV
  if (closeup.value?.metruVideoSkillsPage === index) return closeup.value?.metruVideoSkills
}

const handleClose = () => {
  console.log('CLOSE DIALOG')
  emit('closeDialog')
}
</script>
