<template>
  <Loading v-for="i in 3" v-if="loading" />
  <div v-else>
    <BaseSection
      :title="$t('candidateManagement.candidateManagement') + '-' + 'Booking ID:' + `${query.bookingId}`"
      :border="false"
      class="mb-4"
    >
      <template #icons>
        <div class="flex items-center justify-center gap-6">
          <BaseButton
            v-if="isEvalDue"
            class="font-semibold"
            severity="secondary"
            size="small"
            @click="generateEvaluation"
            :disabled="!isEvalDue"
          >
            <BaseIcon class="prime text-lg prime-bolt" />
            {{ $t('candidateManagement.aiEvaluate') }}
          </BaseButton>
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
            optionDisabled="disabled"
            :options="sortOptions"
            :default-value="sortOptions[0].value"
          />
          <InfoVideo video-name="CM_sort" />
        </div>
      </template>

      <!-- AI Top Recommendation -->
      <div
        v-if="AIEval?.highest"
        class="mb-4 overflow-hidden rounded-2xl border-2 border-secondary-300 bg-gradient-to-b from-secondary-50 to-white"
      >
        <div class="flex items-start gap-4 p-5">
          <div class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-secondary-500">
            <BaseIcon class="text-3xl text-white prime-trophy" />
          </div>
          <div class="flex-1">
            <div class="flex flex-wrap items-center gap-3">
              <div class="text-2xl font-semibold text-secondary-600">
                {{ $t('candidateManagement.aiTopRecommendation') }}
              </div>
              <div class="rounded-full bg-primary-500 px-3 py-1 text-sm font-semibold uppercase text-white">
                {{ $t('candidateManagement.matchBest') }}
              </div>
            </div>
            <div class="mt-1 text-surface-500">{{ $t('candidateManagement.aiTopRecommendationDesc') }}</div>
          </div>
        </div>

        <div class="flex flex-col gap-4 px-5 pb-5 md:flex-row md:items-end md:justify-between">
          <div class="flex-1">
            <div class="text-3xl font-semibold text-surface-900">{{ AIEval.highest.name || '' }}</div>
            <div class="mt-1 text-surface-500">{{ topMatchSummary }}</div>

            <div class="mt-6 flex flex-wrap gap-10">
              <div>
                <div class="text-xs font-semibold uppercase tracking-wider text-surface-500">
                  {{ $t('candidateManagement.relevance') }}
                </div>
                <div class="text-2xl font-semibold text-secondary-600">{{ AIEval.highest.scores.relevance }}%</div>
              </div>
              <div>
                <div class="text-xs font-semibold uppercase tracking-wider text-surface-500">
                  {{ $t('candidateManagement.experience') }}
                </div>
                <div class="text-2xl font-semibold text-secondary-600">{{ AIEval.highest.scores.experience }}%</div>
              </div>
              <div>
                <div class="text-xs font-semibold uppercase tracking-wider text-surface-500">
                  {{ $t('candidateManagement.skills') }}
                </div>
                <div class="text-2xl font-semibold text-secondary-600">{{ AIEval.highest.scores.skills_match }}%</div>
              </div>
            </div>
          </div>

          <div class="flex w-full items-center justify-end md:w-auto">
            <div class="rounded-2xl bg-gradient-to-b from-secondary-400 to-secondary-600 p-5 text-center text-white">
              <div class="text-3xl font-bold leading-none">{{ AIEval.highest.scores.overall }}%</div>
              <div class="mt-1 text-sm uppercase tracking-wider">{{ $t('candidateManagement.overallScore') }}</div>
            </div>
          </div>
        </div>

        <!-- Embedded candidate panel for the top match -->
        <div v-if="topMatchCandidate" class="border-t-2 border-secondary-200 bg-white/80">
          <RecruiterCMPanel
            :key="topMatchCandidate._id.$oid"
            :candidateDetails="{ ...topMatchCandidate }"
            :eval-data="(AIEval as any)[topMatchCandidate.userEmail] || undefined"
            :selectedQuestion="selectedQuestion.value.questionNumber"
            :booking-id="`${query.bookingId as string}`"
            :company-id="`${query.companyId as string}`"
            :jobcode-id="`${query.jobcodeId as string}`"
            :jobad-id="`${query.jobadId as string}`"
            hide-eval-block
          />
        </div>
      </div>

      <div class="flex items-center justify-between">
        <div class="mb-2">{{ $t('candidateManagement.desc') }}</div>
        <InfoVideo video-name="CM_canbox" />
      </div>

      <div v-if="paginatedCandidates.length" id="cmCandidateList">
        <RecruiterCMPanel
          v-for="item in paginatedCandidates"
          :key="item._id.$oid"
          :candidateDetails="{ ...item }"
          :eval-data="(AIEval && (AIEval as any)[item.userEmail]) || undefined"
          :selectedQuestion="selectedQuestion.value.questionNumber"
          :booking-id="`${query.bookingId as string}`"
          :company-id="`${query.companyId as string}`"
          :jobcode-id="`${query.jobcodeId as string}`"
          :jobad-id="`${query.jobadId as string}`"
        />
        <div v-if="visibleCandidates.length > PAGE_SIZE" class="mt-4 flex justify-center">
          <BasePaginator
            :rows="PAGE_SIZE"
            :first="firstRowToShow"
            :total-records="visibleCandidates.length"
            @page="handlePageChange"
          />
        </div>
      </div>
      <div v-else-if="!sortedList.length" class="mt-4 text-center font-bold">
        {{ $t('candidateManagement.noCandidates') }}
      </div>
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
import type { CandidateEvaluation } from '~/ts/types/jobcode.types'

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
const sortOptions = computed(() => [
  { label: t('candidateManagement.sortRecent'), value: 'latest' },
  { label: t('candidateManagement.sortOldest'), value: 'oldest' },
  { label: t('candidateManagement.sortHighestRating'), value: 'highestRatings' },
  { label: t('candidateManagement.sortLowestRating'), value: 'lowestRatings' },
  { label: t('candidateManagement.sortAIRanking'), value: 'aiRanking', disabled: !hasAIEvaluation.value },
  { label: t('candidateManagement.sortStatusNew'), value: 'new' },
  { label: t('candidateManagement.sortStatusInReview'), value: 'inReview' },
  { label: t('candidateManagement.sortStatusInterview'), value: 'interview' },
  { label: t('candidateManagement.sortStatusAccepted'), value: 'accepted' },
  { label: t('candidateManagement.sortStatusDenied'), value: 'denied' },
])

const handleSort = (val: string) => {
  candidateManagementStore.sortList(val)
  firstRowToShow.value = 0
}

onMounted(async () => {
  loading.value = true
  if (query.jobcodeId) {
    // Not awaited: the analysis chart shows its optimal-value markers once they arrive. Every
    // candidate's chart shows the job's optimal values (sample charts included), so they are asked
    // for on every jobcode booking. Generated once per job, then served from the server cache.
    void jobcodeStore.fetchPrecireOptimal(query.bookingId as string)
  }
  try {
    // None of these needs another's result, so they load side by side; the page still waits for
    // all of them before rendering, as before. `finally` keeps a failed request from leaving the
    // skeleton up forever.
    await Promise.all([
      candidateManagementStore.getAppliedList(query.companyId! as string, query.bookingId! as string),
      candidateManagementStore.fetchCandidateStatuses(),
      query.jobcodeId ? jobcodeStore.getJobCodeByBookingId(query.bookingId as string) : undefined,
    ])
  } finally {
    loading.value = false
  }
})

onUnmounted(async () => {
  inviteList.value = []
})

watch(sortedList, newVal => {
  console.log('sorted List', newVal)
})

const generateEvaluation = async () => {
  loading.value = true
  // The criteria the recruiter typed into the jobcode's Results section are what the candidates are
  // scored against: the endpoint takes them as the job description and falls back to "No job
  // description provided" when nothing is sent (imap/src/ai_jobcode/cand_evaluation.rs:63-66).
  const criteria = jobcodeDataByBookingId.value?.[0]?.aiFieldOfActivity?.trim()
  await jobcodeStore.JCEval({
    booking_id: Number(query.bookingId),
    ...(criteria ? { jobDescription: criteria } : {}),
  })
  await jobcodeStore.getJobCodeByBookingId(query.bookingId as string)
  loading.value = false
}
const AIEval = computed(() => {
  if (
    jobcodeDataByBookingId.value &&
    jobcodeDataByBookingId.value[0] &&
    jobcodeDataByBookingId.value[0].OpenApiEvaluation &&
    jobcodeDataByBookingId.value[0].OpenApiEvaluation[0]?.candidate_evalution &&
    sortedList.value.length !== 0
  ) {
    const aiEval = jobcodeDataByBookingId.value[0].OpenApiEvaluation[0].candidate_evalution.reduce<
      Record<string, CandidateEvaluation & { name?: string }>
    >((acc: any, curr) => {
      acc[curr.candidate_email] = curr
      return acc
    }, {})
    const highest = jobcodeDataByBookingId.value[0].OpenApiEvaluation[0].candidate_evalution.sort(
      (a, b) => b.scores.overall - a.scores.overall,
    )[0]
    aiEval.highest = highest
    const highestCandidate = sortedList.value.find(candidate => candidate.userEmail === highest.candidate_email)
    if (highestCandidate) {
      aiEval.highest.name = `${highestCandidate.userFirstName} ${highestCandidate.userLastName}`
    }
    return aiEval
  } else {
    return undefined
  }
})

// Same English-only AI text as the per-candidate panel — machine translated for
// de/es, see composables/useTranslatedText.ts.
const topMatchSummary = useTranslatedText(() => AIEval.value?.highest?.summary)

const hasAIEvaluation = computed(() => {
  if (!AIEval.value) return false
  return Object.keys(AIEval.value).some(key => key !== 'highest')
})

const topMatchEmail = computed(() => AIEval.value?.highest?.candidate_email || '')

const topMatchCandidate = computed(() =>
  topMatchEmail.value ? sortedList.value.find(item => item.userEmail === topMatchEmail.value) : undefined,
)

const visibleCandidates = computed(() =>
  topMatchCandidate.value ? sortedList.value.filter(item => item.userEmail !== topMatchEmail.value) : sortedList.value,
)

// The applied-list endpoint returns every applicant in one response (repository/candidateManagement.ts:31),
// so paging happens client-side over the already-sorted list.
const PAGE_SIZE = 10
const firstRowToShow = ref(0)

const paginatedCandidates = computed(() =>
  visibleCandidates.value.slice(firstRowToShow.value, firstRowToShow.value + PAGE_SIZE),
)

const handlePageChange = (event: { first: number; page: number }) => {
  firstRowToShow.value = event.first
  document.getElementById('cmCandidateList')?.scrollIntoView({ behavior: 'smooth' })
}

// Deleting applicants (or a status filter narrowing the list) can shrink it past the current offset
// and leave the page blank — clamp back onto the last page that still has rows.
watch(
  () => visibleCandidates.value.length,
  length => {
    if (firstRowToShow.value >= length) {
      firstRowToShow.value = Math.max(0, (Math.ceil(length / PAGE_SIZE) - 1) * PAGE_SIZE)
    }
  },
)

const rawEvaluations = computed(() => jobcodeDataByBookingId.value?.[0]?.OpenApiEvaluation?.[0]?.candidate_evalution)

watch(
  rawEvaluations,
  newEvals => {
    if (!newEvals?.length) {
      candidateManagementStore.setAiScoreMap({})
      return
    }
    const map: Record<string, number> = {}
    newEvals.forEach(evalItem => {
      const score = evalItem?.scores?.overall
      if (typeof score === 'number' && Number.isFinite(score)) {
        map[evalItem.candidate_email] = score
      }
    })
    candidateManagementStore.setAiScoreMap(map)
  },
  { immediate: true },
)

const isEvalDue = computed(() => {
  const appliedCandidates = sortedList.value.map(candidate => candidate.userEmail)
  if (appliedCandidates.length === 1) return false
  const evalCandidates = AIEval.value ? Object.keys(AIEval.value).filter(key => key !== 'highest') : []
  if (evalCandidates.length === 0 && appliedCandidates.length >= 2) return true
  return !appliedCandidates.every(candidate => evalCandidates.includes(candidate))
})

const questions = computed(() => {
  if (jobcodeDataByBookingId.value && jobcodeDataByBookingId.value[0]) {
    // `question_no` is a stable identifier, not a position. Deleting a question leaves a permanent
    // gap (`deleteQuestion` in components/RecruiterJCQuestions.vue only splices the array) and
    // `addQuestion` hands out max+1, so a 7-question jobcode can legitimately hold
    // [1, 2, 3, 4, 5, 7, 8]. The jobcode editor and the candidate-facing interview both label by
    // position, so label by position here as well — and keep `question_no` as the value, because
    // that is the key the recorded answer videos are filed under.
    const _questions = [...jobcodeDataByBookingId.value[0].questions].sort((a, b) => a.question_no - b.question_no)
    const options = _questions.map((question, index) => {
      return {
        label: `${t('candidateManagement.question')} ${index + 1}`,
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
