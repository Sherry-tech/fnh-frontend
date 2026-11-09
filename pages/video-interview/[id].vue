<template>
  <div v-auto-animate>
    <div v-if="initiating" class="flex h-screen items-center justify-center">
      <BaseProgressSpinner />
    </div>
    <div v-else v-auto-animate class="h-full pb-6 2xl:container">
      <!-- Slimmer on phones (48 px logo, 16 px padding) so each step fits the Safari viewport; desktop unchanged. -->
      <div class="flex w-full items-center justify-between p-4 lg:p-6">
        <div class="min-h-12 lg:min-h-24">
          <img
            v-if="companyLogo"
            class="aspect-square w-12 rounded-lg bg-primary-500 lg:w-24 lg:rounded-xl"
            :src="companyLogo"
          />
        </div>
        <BaseIcon
          v-show="route.name !== 'video-interview-id-onboarding'"
          class="cursor-pointer text-3xl prime-times lg:text-4xl"
          @click="handleAbort"
        />
      </div>
      <NuxtPage v-if="!initiating && !showBrowserCompatPopup" />
      <!-- <div class="dummy"/> -->
    </div>
    <VideoInterviewBrowserCompatibility
      v-model:visible="showBrowserCompatPopup"
      :compatibleBrowserList="compatibleBrowserList"
      :isOutdated="isBrowserOutdated"
    />
    <VideoInterviewRequestAttempt ref="requestAttempDialog" />
    <VideoInterviewAbortModal ref="abortModal" />
  </div>
</template>

<script setup lang="ts">
import VideoInterviewBrowserCompatibility from '~/components/VideoInterviewBrowserCompatibility.vue'
import VideoInterviewAbortModal from '~/components/VideoInterviewAbortModal.vue'

definePageMeta({
  layout: 'interview-layout',
})

const { initiateInterview } = useJobcodeStore()
const { initiating, jobcodeData, compatibleBrowserList, showBrowserCompatPopup, isBrowserOutdated } =
  storeToRefs(useJobcodeStore())
const route = useRoute()
const abortModal = ref<InstanceType<typeof VideoInterviewAbortModal>>()

const companyLogo = computed(() => {
  if (!jobcodeData.value) return
  return jobcodeData.value.company[0].companyLogo
})

onMounted(async () => {
  await initiateInterview()
})

const handleAbort = () => {
  abortModal.value?.show()
}

// When the user refresh/leave the current tab show a warning message
useEventListener(window, 'beforeunload', event => {
  event.preventDefault()
})
</script>
