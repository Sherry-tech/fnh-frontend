<template>
  <div v-auto-animate class="h-screen">
    <div v-if="initiating" class="flex h-screen items-center justify-center">
      <BaseProgressSpinner />
    </div>
    <div v-else v-auto-animate class="h-full 2xl:container sm:py-6">
      <BaseCard
        class="h-full rounded-none sm:mx-6 sm:rounded-lg"
        pt:header="relative"
        pt:body="p-0 h-full min-h-[600px] aspect-[9/16] max-w-full mx-auto bg-surface-50 rounded-none sm:rounded-lg overflow-y-auto scrollBar"
        pt:content="p-0 h-full"
      >
        <template #header>
          <div class="absolute top-0 z-10 hidden w-full justify-between p-6 md:flex">
            <img class="w-52 rounded-xl" src="assets/images/logos/find-hire-logo.png?url" />
            <BaseIcon
              v-show="route.name !== 'video-interview-id-onboarding'"
              class="cursor-pointer text-4xl prime-times"
              @click="handleAbort"
            />
          </div>
        </template>
        <template #content>
          <div class="relative">
            <div class="absolute top-0 z-20 flex w-full flex-shrink-0 justify-end p-4 md:hidden">
              <BaseIcon
                v-show="route.name !== 'video-interview-id-onboarding'"
                class="cursor-pointer text-4xl prime-times"
                @click="handleAbort"
              />
            </div>
          </div>
          <NuxtPage v-if="!initiating && !showBrowserCompatPopup" />
        </template>
      </BaseCard>
    </div>
    <VideoInterviewBrowserCompatibility
      v-model:visible="showBrowserCompatPopup"
      :compatibleBrowserList="compatibleBrowserList"
      :isOutdated="isBrowserOutdated"
    />
  </div>
</template>

<script setup lang="ts">
import VideoInterviewBrowserCompatibility from '~/components/VideoInterviewBrowserCompatibility.vue'

definePageMeta({
  layout: 'interview-layout',
})

const { initiateInterview } = useProfileVideoStore()
const { initiating, compatibleBrowserList, showBrowserCompatPopup, isBrowserOutdated } =
  storeToRefs(useProfileVideoStore())
const route = useRoute()
const router = useRouter()
const { confirm } = useConfirm()
const { t } = useI18n()

const handleAbort = async () => {
  const confirmResponse = await confirm({
    title: t('candidate.profileVideo.cancelTitle'),
    message: t('candidate.profileVideo.cancelMessage'),
  })
  if (confirmResponse.rejected) return
  router.replace({ name: 'candidate-dashboard' })
}

onMounted(async () => {
  await initiateInterview()
})
</script>

<style lang="scss">
.scrollBar {
  &::-webkit-scrollbar-track {
    border-radius: 10px;
    background-color: transparent;
  }
  &::-webkit-scrollbar {
    width: 6px;
    background-color: #f5f5f5;
  }
  &::-webkit-scrollbar-thumb {
    border-radius: 10px;
    background-color: #c1c1c1;
  }
}
</style>
