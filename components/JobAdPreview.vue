<template>
  <div v-if="loading">
    <BaseCard v-for="n in 5">
      <template #content>
        <BaseSkeleton width="8rem" class="mb-2" />
        <BaseSkeleton height="10rem" class="mb-2" />
      </template>
    </BaseCard>
  </div>
  <BaseCard v-else pt:body="block" pt:caption="hidden" pt:content="grid grid-cols-5 grid-rows-1 gap-x-8">
    <template #content>
      <div class="col-span-1 p-2 text-center">
        <BaseImage width="170" :src="company?.companyLogo || noLogo" />
        <NuxtLink to="" class="text-lg font-semibold">
          {{ company?.compName }}
        </NuxtLink>
        <BaseDivider />
        <div class="flex items-center justify-between">
          <span>Employees</span> <span>{{ company?.numberofEmployees }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span>Vacancies</span> <span>{{ company?.numberofEmployees }}</span>
        </div>
      </div>

      <div class="col-span-2 grid grid-cols-2 grid-rows-2 place-items-center gap-4">
        <BaseImage
          v-for="n in 4"
          :src="jobAdDetail?.JobAd[0].previewImages[n - 1] || defaultImg"
          class="h-full"
          preview
        />
      </div>

      <div v-if="jobAdDetail" class="col-span-2 max-h-[280px] overflow-hidden">
        <JobsearchMedia :job="jobAdDetail?.JobAd[0]" />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { JobAdDetail } from '~/ts/types/job.types'
import noLogo from '~/assets/images/company/no-logo.png'
import defaultImg from '~/assets/images/jobs/default-image.png'

const { getJobAdById } = useJobStore()
const loading = ref<boolean>(false)
const jobAdDetail = ref<JobAdDetail | undefined>(undefined)
const company = ref<JobAdDetail['JobAd'][0]['companyProfile'][0] | undefined>(undefined)

const props = defineProps<{
  bookingId: string
  companyId: string
}>()

onMounted(async () => {
  try {
    console.log('LOODAOD')
    loading.value = true
    const res = await getJobAdById({
      bookingId: props.bookingId,
      companyId: props.companyId,
    })
    console.log('AD detials: ', res)
    jobAdDetail.value = res
    console.log('JOB AD', jobAdDetail.value?.JobAd[0])
    company.value = jobAdDetail.value?.JobAd[0].companyProfile[0]
    loading.value = false
  } catch (e) {
    console.log('e: ', e)
    loading.value = false
  }
})
</script>
