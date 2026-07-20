<template>
  <div v-if="loading">
    <BaseCard v-for="n in 5" :key="n">
      <template #content>
        <BaseSkeleton width="8rem" class="mb-2" />
        <BaseSkeleton height="10rem" class="mb-2" />
      </template>
    </BaseCard>
  </div>
  <BaseCard v-else>
    <template #content>
      <i
        v-if="navigation"
        v-tooltip.top="'Back to job search'"
        @click="router.push('/jobs')"
        class="pi pi-arrow-left mb-4 cursor-pointer text-lg text-secondary-500"
      />
      <div class="grid grid-cols-1 gap-y-6 sm:grid-cols-5 sm:grid-rows-1 sm:gap-x-8">
        <div class="col-span-1 p-2 text-center">
          <BaseImage width="100%" class="mb-2" :src="company?.companyLogo || noLogo" preview />
          <NuxtLink
            :to="
              BFStore.businessProfilePublic?.published ? `/recruiter/businessProfilePublic/${company?.companyId}` : ''
            "
            class="text-lg font-semibold"
            :class="[BFStore.businessProfilePublic?.published ? 'underline' : '']"
          >
            {{ company?.compName }}
          </NuxtLink>
          <BaseDivider />
          <div class="flex items-center justify-between">
            <span>Employees</span> <span>{{ company?.numberofEmployees }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Vacancies</span> <span>{{ 2 }}</span>
          </div>
        </div>

        <div class="col-span-1 grid grid-cols-2 grid-rows-2 place-items-center gap-4">
          <BaseImage v-for="n in 4" :src="jobAdDetail?.previewImages[n - 1] || defaultImg" preview />
        </div>

        <div v-if="jobAdDetail" class="max-h-[280px] overflow-hidden sm:col-span-3">
          <JobSearchMedia :job="jobAdDetail" />
        </div>
      </div>

      <JobAdCompanyInfo v-if="jobAdDetail && showInfo" :job="jobAdDetail" />
    </template>
  </BaseCard>

  <BaseCard v-if="jobAdDetail" class="mt-6">
    <template #content>
      <BaseHeading text="General Information" />
      <div :class="[isJobcode(jobAdDetail) ? 'flex flex-col gap-4 sm:flex-row sm:flex-nowrap' : '']">
        <div class="flex flex-col items-center justify-center gap-2 bg-slate-100 p-3" v-if="isJobcode(jobAdDetail)">
          <BaseImage :src="jobAdDetail.Jobcode[0].qr_code" width="100" height="100" alt="qr-code" preview />
          <p class="text-center text-sm font-semibold">
            Scan the job code with the Find & Hire app and start that Job Interview.
          </p>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div v-for="info in generalInfo" :key="info.name" class="min-w-0 break-words">
            <p class="text-lg font-semibold">{{ info.name }}</p>
            <p>{{ info.details }}</p>
          </div>
        </div>
      </div>
    </template>
  </BaseCard>

  <BaseCard v-if="jobAdDetail" class="mt-6">
    <template #content>
      <BaseHeading :text="jobAdDetail.jobTitle" />
      <BaseEditor pt:toolbar="hidden" :defaultValue="jobAdDetail.presentYourCompany" readonly />
    </template>
  </BaseCard>

  <BaseCard v-if="jobAdDetail" class="mt-6">
    <template #content>
      <BaseHeading text="Tasks" />
      <BaseEditor pt:toolbar="hidden" :defaultValue="jobAdDetail.taskDescription" readonly />
    </template>
  </BaseCard>

  <BaseCard v-if="jobAdDetail" class="mt-6">
    <template #content>
      <BaseHeading text="Qualification" />
      <BaseEditor pt:toolbar="hidden" :defaultValue="jobAdDetail.requiredQualification" readonly />
    </template>
  </BaseCard>

  <BaseCard v-if="jobAdDetail" class="mt-6">
    <template #content>
      <BaseHeading text="Benefits" />
      <BaseEditor pt:toolbar="hidden" :defaultValue="jobAdDetail.employeeBenefits" readonly />
    </template>
  </BaseCard>
  <slot name="controls" />
</template>

<script setup lang="ts">
import type { JobAdDetail } from '~/ts/types/job.types'
import noLogo from '~/assets/images/company/no-logo.png'
import defaultImg from '~/assets/images/jobs/default-image.png'

const { getJobAdById } = useJobStore()
const loading = ref<boolean>(false)
const router = useRouter()
const BFStore = useBusinessProfileStore()
const authStore = useAuthStore()
const { verification_token } = storeToRefs(authStore)
const jobAdDetail = ref<JobAdDetail['JobAd'][0] | undefined>(undefined)

const company = ref<JobAdDetail['JobAd'][0]['companyProfile'][0] | undefined>(undefined)
const isJobcode = (job: JobAdDetail['JobAd'][0]) => {
  return !!(job.Jobcode && job.Jobcode[0]) || (job.Booking && job.Booking[0] && job.Booking[0].isConnectedProduct)
}

const props = withDefaults(
  defineProps<{
    bookingId: string
    companyId: string
    navigation?: boolean
    showInfo?: boolean
  }>(),
  {
    showInfo: true,
    navigation: false,
  },
)

const generalInfo = computed(() => {
  return [
    {
      name: 'Employement type',
      details: jobAdDetail.value?.employmentType || '-',
    },
    {
      name: 'Position',
      details: jobAdDetail.value?.position || '-',
    },
    {
      name: 'Career stage',
      details: jobAdDetail.value?.careerStage || '-',
    },
    {
      name: 'Graduation',
      details: jobAdDetail.value?.graduationType || '-',
    },
    {
      name: 'Field of activity',
      details: Array.isArray(jobAdDetail.value?.fieldOfActivity) ? jobAdDetail.value.fieldOfActivity.join(', ') : '-',
    },
    {
      name: 'Industry',
      details: jobAdDetail.value?.businessType ? jobAdDetail.value?.businessType[0] : '-',
    },
    {
      name: 'Location',
      details: jobAdDetail.value?.jobLocation || '-',
    },
    {
      name: 'Salary',
      details:
        jobAdDetail.value?.salary + `${jobAdDetail.value?.salaryType ? ' per ' + jobAdDetail.value.salaryType : ''}`,
    },
  ]
})

onMounted(async () => {
  try {
    loading.value = true
    const res = await getJobAdById({
      bookingId: props.bookingId,
      companyId: props.companyId,
    })
    await BFStore.getPublicProfile(props.companyId, verification_token.value ? false : true)
    jobAdDetail.value = res?.JobAd[0]
    company.value = jobAdDetail.value?.companyProfile[0]
    loading.value = false
  } catch (e) {
    console.log('e: ', e)
    loading.value = false
  }
})
</script>
