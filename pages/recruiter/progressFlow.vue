<template>
  <div class="main-wrapper">
    <div class="container-common">
      <div class="main-section clearfix">
        <div class="main-content-block">
          <div class="top-header-block main-con">
            <BaseSection class="mb-4">
              <div class="flex items-center justify-between">
                <h3 class="text-2xl font-normal text-gray-500">
                  {{ $t('Candidates activity') }}
                </h3>
                <BaseInput
                  :placeholder="$t('Search candidates by email')"
                  v-model="searchEmail"
                  name="search"
                  type="search"
                  class="!w-72"
                  @keydown="handleKeyPress"
                />
              </div>
            </BaseSection>
            <Loading v-if="loading" />
            <div v-else class="overflow-x-auto">
              <BaseTable :columns="columns" :table-data="tableData">
                <template #name="{ data }">
                  <span>{{ data.firstName + ' ' + data.lastName }}</span>
                </template>
                <template #time="{ data }">
                  <span>{{ data.newFlag ? $t('NEW') : getElapsedTime(data.updatedDate.$date) }}</span>
                </template>
                <template #options="{ data }">
                  <BaseIcon class="prime cursor-pointer prime-user" @click="handleClick(data)" />
                </template>
              </BaseTable>
            </div>
          </div>

          <div class="mt-4 flex justify-center">
            <BasePaginator :rows="10" :total-records="pageCount" @page="changePage" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { storeToRefs } from 'pinia'
import { usePFStore } from '~/stores/PFStore'

const { t } = useI18n()
const pfStore = usePFStore()
const { getNewStatusCandidatePF, markSeenPF } = pfStore
const { pfCandidateActivities } = storeToRefs(pfStore)

const tableData = ref([])
const loading = ref(false)
const searchEmail = ref('')
const query = ref('')
const currPage = ref(1)
const pageCount = ref(0)

const columns = computed(() => [
  {
    field: 'name',
    header: t('Name'),
    template: true,
  },
  {
    field: 'candidateEmail',
    header: t('Email'),
  },
  {
    field: 'time',
    header: t('Time'),
    template: true,
  },
  {
    field: 'options',
    header: t('Options'),
    template: true,
  },
])

const getElapsedTime = (docUpdateDate: any) => {
  let date = dayjs(docUpdateDate)
  return date.fromNow()
}

const handleKeyPress = async (e: any) => {
  if (e.code === 'Enter' || e.code === 'NumpadEnter') {
    query.value = searchEmail.value
    await getCandidates(currPage.value, query.value)
  }
}

const handleClick = async (row: any) => {
  try {
    let promises: any[] = []
    row.fileDetails.forEach((file: any) => {
      if (file.newFlag) {
        promises.push(markSeenPF({ pfId: file.pfId, candidateEmail: row.candidateEmail }))
      }
    })
    await Promise.all(promises)
    if (row.newFlag) await getNewStatusCandidatePF({ page: 1, count: 10 })
    navigateTo({
      path: `/candidate/profile/${row.candidateId}`,
      query: { fromPf: 'true' },
    })
  } catch (error) {
    console.log('ERROR in view', error)
  }
}

const changePage = async (event: any) => {
  console.log('event', event)
  currPage.value = event.page + 1
  await getCandidates(event.page + 1)
}

const getCandidates = async (pageNum: any, searchEmail?: any) => {
  await getNewStatusCandidatePF({ page: pageNum, count: 10, textSearch: searchEmail })
}

onMounted(async () => {
  try {
    loading.value = true
    await getCandidates(currPage.value, searchEmail.value)
    loading.value = false
  } catch (e) {
    console.error(e)
  }
})

watch(
  () => pfCandidateActivities.value,
  (newVal: any) => {
    if (Object.keys(newVal).length) {
      console.log('val', newVal)
      tableData.value = newVal.SearchedResult ? newVal.SearchedResult : []
      pageCount.value = newVal.TotalCount[0].count
    }
  },
  { deep: true, immediate: true },
)

watch(searchEmail, (newVal: any) => {
  if (newVal === '') {
    query.value = ''
    getCandidates(currPage.value, query.value)
  }
})
</script>
