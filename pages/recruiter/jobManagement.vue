<template>
  <div v-if="recruiterInfo">
    <RecruiterJobManagement v-if="!isCI" @openConfigureDialog="openConfigureDialog" />
    <RecruiterJobManagementCI v-else @openConfigureDialog="openConfigureDialog" />
    <GenerateInterviewQuestions ref="genQuestions" @navigate="navigateToJobEdit" />
    <BaseDialog v-model:visible="visible" pt:header="p-2">
      <div class="my-4 flex flex-col items-center">
        <div class="flex h-20 w-20 items-center justify-center rounded-full bg-secondary-100">
          <BaseIcon class="bg-secondary-500 text-4xl ph-flask" />
        </div>
        <h2 class="mt-4 text-3xl font-bold text-black">Configure JobCode</h2>
        <p class="text- mt-4 text-center text-gray-600">
          Do you want to configure Jobcode with AI assistance, or do you want to configure manually?
        </p>
        <BaseButton class="mt-4 w-full font-bold" severity="secondary" @click="openGenQuestions"
          >Yes, use AI Assistance</BaseButton
        >
        <BaseButton
          class="mt-4 w-full border-gray-400 bg-transparent font-bold text-gray-600"
          @click="navigateToJobEdit"
          >No, I want to configure manually</BaseButton
        >
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import GenerateInterviewQuestions from '~/components/GenerateInterviewQuestions.vue'

const { recruiterInfo, isCI } = storeToRefs(useRecruiterStore())
const genQuestions = ref<InstanceType<typeof GenerateInterviewQuestions> | null>(null)
const visible = ref(false)
const jobData = ref<any>(null)

const openConfigureDialog = (data: any) => {
  visible.value = true
  jobData.value = data
}

const openGenQuestions = () => {
  visible.value = false
  console.log('genQuestions: ', genQuestions.value)
  genQuestions.value?.show()
}

const navigateToJobEdit = async () => {
  const data = jobData.value
  await navigateTo({
    path: '/recruiter/jobEdit',
    query: {
      bookingId: data.bookingId,
      companyId: data.companyId.$oid,
      mainProduct: data.mainProduct,
      isConnected: data.isConnectedProduct,
      precire: data.isPrecire,
      jobReel: data.jobReelTag,
    },
  })
}
</script>
