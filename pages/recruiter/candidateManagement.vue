<template>
  <Loading v-for="i in 3" v-if="loading" />
  <div v-else>
    <BaseSection
      :title="$t('candidateManagement.candidateManagement') + '-' + 'Booking ID:' + `${query.bookingId}`"
      :border="false"
      class="mb-4"
    >
      <template #icons>
        <div class="flex items-center gap-6">
          <div class="flex cursor-pointer items-center gap-2" @click="inviteCandidate = true">
            <i class="pi pi-envelope" />
            <span>{{ $t('candidateManagement.invite') }}</span>
          </div>
          <InfoVideo video-name="CM_ivite" />
        </div>
      </template>
    </BaseSection>

    <BaseSection :title="(query.jobTitle as string) || ''" :border="true">
      <template #icons>
        <div class="flex items-center justify-end gap-2">
          <PrimeSelect
            name="question"
            optionLabel="label"
            class="!w-[150px]"
            v-model="selectedQuestion"
            :options="questions"
          >
            <template #value="slotProps">
              <div>
                {{ slotProps.value.label }}
              </div>
            </template>
            <template #option="slotProps">
              <div class="flex items-center">
                <div v-tooltip.left="slotProps.option.value.text">{{ slotProps.option.label }}</div>
              </div>
            </template>
          </PrimeSelect>
          <BaseSelect
            class="!w-[160px]"
            @value-change="handleSort"
            name="sort"
            optionValue="value"
            optionLabel="label"
            :options="sortOptions"
            :default-value="sortOptions[0].value"
          />
          <InfoVideo video-name="CM_sort" />
        </div>
      </template>
      <div class="flex items-center justify-between">
        <div class="mb-2">{{ $t('candidateManagement.desc') }}</div>
        <InfoVideo video-name="CM_canbox" />
      </div>
      <RecruiterCMPanel
        v-if="sortedList.length"
        v-for="(item, indx) in sortedList"
        :key="item._id.$oid"
        :candidateDetails="{ ...item }"
        :selectedQuestion="selectedQuestion.value.questionNumber"
        :booking-id="`${query.bookingId as string}`"
        :company-id="`${query.companyId as string}`"
        :jobcode-id="`${query.jobcodeId as string}`"
        :jobad-id="`${query.jobadId as string}`"
      />
      <div v-else class="mt-4 text-center font-bold">{{ $t('candidateManagement.noCandidates') }}</div>
    </BaseSection>
    <RecruiterCMInvite
      :visible="inviteCandidate"
      @close="inviteCandidate = false"
      :jobcode-id="`${query.jobcodeId as string}`"
      :booking-id="`${query.bookingId as string}`"
      :job-title="`${query.jobTitle as string}`"
    />
  </div>
</template>

<script setup lang="ts">
const candidateManagementStore = useCandidateManagementStore()
const jobcodeStore = useJobcodeStore()
const { jobcodeDataByBookingId } = storeToRefs(jobcodeStore)
const { sortedList, inviteList } = storeToRefs(candidateManagementStore)
const { t } = useI18n()
const inviteCandidate = ref<boolean>(false)
const selectedQuestion = ref<(typeof questions.value)[0]>({
  label: `${t('candidateManagement.fullInterview')}`,
  value: {
    text: '',
    questionNumber: 0,
  },
})
const route = useRoute()
const loading = ref<boolean>(false)
const query = route.query
const sortOptions = [
  { label: t('candidateManagement.sortRecent'), value: 'latest' },
  { label: t('candidateManagement.sortOldest'), value: 'oldest' },
  { label: t('candidateManagement.sortHighestRating'), value: 'highestRatings' },
  { label: t('candidateManagement.sortLowestRating'), value: 'lowestRatings' },
  { label: t('candidateManagement.sortStatusNew'), value: 'new' },
  { label: t('candidateManagement.sortStatusInReview'), value: 'inReview' },
  { label: t('candidateManagement.sortStatusInterview'), value: 'interview' },
  { label: t('candidateManagement.sortStatusAccepted'), value: 'accepted' },
  { label: t('candidateManagement.sortStatusDenied'), value: 'denied' },
]

const handleSort = (val: string) => {
  candidateManagementStore.sortList(val)
}

onMounted(async () => {
  loading.value = true
  await candidateManagementStore.getAppliedList(query.companyId! as string, query.bookingId! as string)
  await candidateManagementStore.fetchCandidateStatuses()

  if (query.jobcodeId) {
    await jobcodeStore.getJobCodeByBookingId(query.bookingId as string)
  }
  loading.value = false
})

onUnmounted(async () => {
  inviteList.value = []
})

watch(sortedList, newVal => {
  console.log('sorted List', newVal)
})

const questions = computed(() => {
  if (jobcodeDataByBookingId.value && jobcodeDataByBookingId.value[0]) {
    const _questions = jobcodeDataByBookingId.value[0].questions
    const options = _questions.map(question => {
      return {
        label: `${t('candidateManagement.question')} ${question.question_no}`,
        value: {
          text: question.question_text,
          questionNumber: question.question_no,
        },
      }
    })
    options.unshift({
      label: `${t('candidateManagement.fullInterview')}`,
      value: {
        text: '',
        questionNumber: 0,
      },
    })
    return options
  } else return []
})
</script>
