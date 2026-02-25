<template>
  <BaseDialog
    dismissableMask
    @hide="handleClose"
    pt:header="hidden"
    pt:footer="justify-center gap-4"
    pt:content="flex items-center justify-center flex-col p-6"
    v-model:visible="visible"
    pt:title="text-center w-full"
  >
    <img src="/job/envelope-apply.svg" alt="envelope" class="mb-4" />
    <p class="mb-4 text-2xl font-semibold">{{ !isApplied ? 'Send application' : 'Congratulations!' }}</p>
    <p class="text-center text-lg" v-html="!isApplied ? applicationText : appliedText" />
    <template #footer>
      <div v-if="!isApplied">
        <BaseButton @click="handleClose" :label="$t('global.buttons.cancel')" class="mr-2" />
        <BaseButton severity="secondary" label="Apply" @click="apply" :loading="loading" />
      </div>
      <BaseButton v-else severity="secondary" label="Ok" @click="handleClose" />
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import type { JobAdDetail, SearchResult } from '~/ts/types/job.types'
const { t } = useI18n()
const { getOpenJobs } = useJobStore()
const params = useUrlSearchParams('history')
const { showWarning, showSuccess } = useMetruToast()
const { applyToJob } = useJobStore()
const isApplied = ref<boolean>(false)
const loading = ref<boolean>(false)
const props = defineProps<{
  isModalOpen: boolean
  job: SearchResult | JobAdDetail['JobAd'][0]
}>()
const emit = defineEmits(['toggleModal'])
const visible = ref<boolean>(props.isModalOpen)

watch(
  () => props.isModalOpen,
  newVal => {
    visible.value = newVal
  },
)

const apply = async () => {
  try {
    loading.value = true
    await applyToJob({
      bookingId: props.job.bookingId,
      jobAdId: props.job._id.$oid,
    })
    loading.value = false
    showSuccess({ message: 'Successfully applied to job' })
    getOpenJobs({ page: +params.page || 1, count: 10 })
    handleClose()
    isApplied.value = true
  } catch (e) {
    loading.value = false
    showWarning({
      message: 'Error applying to job',
    })
  }
}

const handleClose = () => {
  emit('toggleModal', false)
  isApplied.value = false
}

const applicationText = computed(() => {
  return `${t('Send your Find & Hire profile as an application for')}<br /> <span class="text-lg font-semibold text-secondary-500">"${props.job?.jobTitle || 'this job'}"</span> 
        ${t('to')} 
        <span class="text-lg font-semibold text-secondary-500">"${props.job?.companyName || 'company'}"</span>.`
})

const appliedText = computed(() => {
  return `${t('Your application for')}<br /> <span class="text-lg font-semibold text-secondary-500">"${props.job?.jobTitle}"</span> 
        ${t('to')} 
        <span class="text-lg font-semibold text-secondary-500">"${props.job?.companyName || 'company'}"</span> ${t('has been sent successfully')}.`
})
</script>
x
