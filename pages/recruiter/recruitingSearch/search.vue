<template>
  <BaseCard v-if="results.length" class="mb-4">
    <template #content> {{ totalCount }} {{ $t('recruitingSearch.matchingCandidates') }} </template>
  </BaseCard>
  <div class="mb-4 flex flex-nowrap items-center justify-center">
    <BaseInput
      class="mr-4 flex-1"
      :placeholder="$t('recruitingSearch.searchInputPlaceholder')"
      name="textsearch"
      type="text"
    />
    <BaseButton
      class="mr-4"
      :label="$t('recruitingSearch.searchBtnText')"
      severity="secondary"
      @click="handleTextSearch"
    />
    <BaseButton
      :label="$t('recruitingSearch.filterBtnText')"
      severity="secondary"
      icon="pi pi-filter text-base"
      :badge="`${filtersCount}`"
      @click="() => toggleFilters(true)"
      :outlined="filtersCount === 0"
      raised
      pt:pcBadge="bg-primary-500"
    />
  </div>
  <template v-if="!fetchingCandidates && results.length" v-for="(candidate, indx) in results" :key="candidate._id.$oid">
    <RecruitingSearchCard
      :forFavorite="false"
      :likes="candidate.rsLikes"
      :id="candidate.candidateId[0]._id.$oid"
      :candidateDetails="candidate"
      :candidateEmail="candidate.userEmail"
      @handleInvite="handleInvite"
      :isLiked="!!favoriteEmails?.includes(candidate.userEmail)"
    />
  </template>
  <CardLoading :count="10" v-if="fetchingCandidates" />
  <BasePaginator
    v-if="!fetchingCandidates && !noResult"
    :rows="10"
    :first="firstRowToShow"
    :totalRecords="totalCount"
    @page="(event: any) => handlePageChange(+event.page + 1)"
  />
  <RecruitingSearchFilters
    @filter="filter"
    @clearFilter="clearFilter"
    :showFilters="showFilters"
    @toggleFilters="toggleFilters"
  />
  <JCInvite :visible="invite" :candidate-data="inviteCandidate" @update:visible="invite = false" />
</template>

<script setup lang="ts">
import * as yup from 'yup'
const params = useUrlSearchParams<Record<string, any>>('history', {
  removeFalsyValues: true,
  removeNullishValues: true,
})
const RSStore = useRSStrore()
const { totalCount, results, noResult, favoriteEmails } = storeToRefs(RSStore)
const recStore = useRecruiterStore()
const { getInfo } = recStore
const invite = ref(false)
const inviteCandidate = ref<{ email: string; firstName: string; lastName: string } | null>(null)
const { recruiterInfo } = storeToRefs(recStore)
const { showSuccess, showInfo } = useMetruToast()
const showFilters = ref<boolean>(false)
const route = useRoute()
const fetchingCandidates = ref<boolean>(false)
const { values, setFieldValue } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      textsearch: yup.string().trim(),
    }),
  ),
})

onMounted(async () => {
  try {
    if (!localStorage.getItem('rsExplainerViewed')) {
      navigateTo('/recruiter/recruitingSearchExplainer')
      return
    }
    if (route.query.approved) {
      await RSStore.updateSubscription({ status: 'APPROVED' })
      showSuccess({
        title: 'Subscription successful',
        message:
          'Thank you, for subscribing to Recruiting Search. We wish you lots of success in recruiting your new employees.',
      })
      await getInfo()
      await clearFilter({})
      return
    } else if (route.query.cancelled) {
      await RSStore.updateSubscription({ status: 'CANCELLED' })
      showInfo({
        title: 'Subscription cancelled',
        message: 'Your subscription is ended',
      })
      await getInfo()
      return
    }
    if (!recruiterInfo.value?.rsEnabled) {
      navigateTo('/recruiter/products?product_purchase=RS')
      return
    }
    setFieldValue('textsearch', params.textsearch || '')
    fetchingCandidates.value = true
    await RSStore.searchCandidates({ ...params, page: +params.page || 1, count: 10 })
    await RSStore.getFavorites()
    fetchingCandidates.value = false
  } catch (e) {
    console.error('Error fetching data: ', e)
  }
})

const filtersCount = computed(() => {
  let filters = { ...params }
  if (filters.page) delete filters.page
  if (filters.textsearch) delete filters.textsearch
  for (let key in filters) {
    if (!filters[key]) delete filters[key]
  }
  return Object.keys(filters).length
})

const handleInvite = (data: { email: string; firstName: string; lastName: string }) => {
  inviteCandidate.value = data
  invite.value = true
}

const handleTextSearch = async () => {
  params.page = '1'
  const trimmed = values.textsearch?.trim()
  if (trimmed) {
    params.textsearch = trimmed
  } else {
    delete params.textsearch
  }
  fetchingCandidates.value = true
  await RSStore.searchCandidates({ ...params, count: 10, page: 1 })
  fetchingCandidates.value = false
}

const firstRowToShow = computed(() => {
  if (!params.page) return 0
  const row = (+params.page - 1) * 10
  return row
})

const filter = async (values: Record<string, any>) => {
  try {
    for (let key in values) {
      params[key] = values[key]
    }
    params.page = '1'
    fetchingCandidates.value = true
    await RSStore.searchCandidates({ ...params, count: 10, page: 1 })
    fetchingCandidates.value = false
  } catch (e) {
    console.log('e: ', e)
  }
}

const clearFilter = async (values: Record<string, any>) => {
  const tempParams = { ...params }
  for (let key in tempParams) {
    params[key] = null
  }

  params.page = '1'
  console.log('params: ', params)
  fetchingCandidates.value = true
  await RSStore.searchCandidates({ count: 10, page: 1 })
  fetchingCandidates.value = false
}

const handlePageChange = async (pageNum: number) => {
  try {
    params.page = `${pageNum}`
    document.getElementById('JSCon')?.scrollIntoView({ behavior: 'smooth' })
    fetchingCandidates.value = true
    await RSStore.searchCandidates({ ...params, count: 10, page: pageNum })
    fetchingCandidates.value = false
  } catch (e) {
    console.error('Error fetching data: ', e)
  }
}

const toggleFilters = (state: boolean) => {
  showFilters.value = state
}
</script>
