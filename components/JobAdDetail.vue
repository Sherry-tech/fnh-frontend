<template>
  <div v-if="loading" class="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:items-start">
    <BaseCard class="lg:col-span-2">
      <template #content>
        <BaseSkeleton width="60%" height="2rem" class="mb-3" />
        <BaseSkeleton width="40%" class="mb-6" />
        <BaseSkeleton height="18rem" />
      </template>
    </BaseCard>
    <BaseCard>
      <template #content>
        <BaseSkeleton width="70%" height="3rem" class="mb-4" />
        <BaseSkeleton height="12rem" />
      </template>
    </BaseCard>
  </div>

  <div v-else-if="jobAdDetail" class="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:items-start">
    <!-- ─── Hero: title, who is hiring, the one action that matters, then media ─── -->
    <BaseCard class="lg:col-span-2 lg:col-start-1 lg:row-start-1">
      <template #content>
        <button
          v-if="navigation"
          class="mb-4 flex items-center gap-2 text-sm text-secondary-500 hover:underline"
          @click="router.push('/jobs')"
        >
          <i class="pi pi-arrow-left text-xs" />Back to job search
        </button>

        <h1 class="text-2xl font-semibold leading-tight lg:text-3xl">{{ jobAdDetail.jobTitle }}</h1>

        <p class="mt-2 text-sm text-gray-500">
          <NuxtLink v-if="companyProfileLink" :to="companyProfileLink" class="font-medium text-secondary-500 underline">
            {{ companyName }}
          </NuxtLink>
          <span v-else class="font-medium">{{ companyName }}</span>
          <span class="mx-[6px] mb-[3px] inline-block h-[3px] w-[3px] rounded-full bg-gray-400" />
          <span>{{ $t('global.general.views', jobAdDetail.jobAdViewCount ?? 0) }}</span>
          <template v-if="publishedAgo">
            <span class="mx-[6px] mb-[3px] inline-block h-[3px] w-[3px] rounded-full bg-gray-400" />
            <span>{{ publishedAgo }}</span>
          </template>
        </p>

        <!-- The four facts a candidate scans for before reading anything else. -->
        <div v-if="highlights.length" class="mt-4 flex flex-wrap gap-2">
          <span
            v-for="highlight in highlights"
            :key="highlight.label"
            class="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-sm text-gray-700"
          >
            <i :class="['pi text-xs text-secondary-500', highlight.icon]" />{{ highlight.label }}
          </span>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <BaseButton
            v-if="!isRecruiter"
            icon="pi pi-envelope"
            :label="hasApplied ? 'Application sent' : $t('global.candidate.sendApplication')"
            :disabled="hasApplied"
            @click="handleApply"
          />
          <NuxtLink :to="`/jobs?companyName=${companyName}`" class="text-sm text-secondary-500 hover:underline">
            All jobs of {{ companyName }}
            <i class="pi pi-arrow-up-right text-xs text-secondary-500" />
          </NuxtLink>
        </div>

        <!-- Fixed 16:9 frame on a dark ground: job reels are often portrait, and
             letterboxing them shows the whole speaker instead of cropping the
             frame down to a face. -->
        <div class="mt-6 overflow-hidden rounded-xl bg-slate-900">
          <div class="aspect-video">
            <JobSearchMedia :job="jobAdDetail" />
          </div>
        </div>

        <!-- Fixed-size thumbs rather than grid columns: an ad with one preview
             image should not leave three empty cells behind. -->
        <div v-if="galleryImages.length" class="mt-3 flex flex-wrap gap-3">
          <div
            v-for="(image, index) in galleryImages"
            :key="index"
            class="h-24 w-24 overflow-hidden rounded-lg bg-slate-100 sm:h-28 sm:w-28"
          >
            <BaseImage :src="image" preview pt:root="block h-full w-full" pt:image="h-full w-full object-cover" />
          </div>
        </div>
      </template>
    </BaseCard>

    <!-- ─── Rail: who is hiring, the spec sheet, and how to start ─── -->
    <aside
      class="flex flex-col gap-6 lg:sticky lg:top-6 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto"
    >
      <BaseCard>
        <template #content>
          <div class="flex items-center gap-4">
            <div class="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-100">
              <BaseImage
                :src="company?.companyLogo || noLogo"
                preview
                pt:root="block h-full w-full"
                pt:image="h-full w-full object-contain p-1"
              />
            </div>
            <div class="min-w-0">
              <NuxtLink
                v-if="companyProfileLink"
                :to="companyProfileLink"
                class="font-semibold underline decoration-1 underline-offset-2"
              >
                {{ companyName }}
              </NuxtLink>
              <p v-else class="font-semibold">{{ companyName }}</p>
              <p v-if="company?.companyHeadquater" class="truncate text-sm text-gray-500">
                {{ company.companyHeadquater }}
              </p>
            </div>
          </div>

          <dl class="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 text-sm">
            <div v-if="employeeCount" class="flex items-baseline justify-between gap-3">
              <dt class="text-gray-500">Employees</dt>
              <dd class="text-right font-medium">{{ employeeCount }}</dd>
            </div>
            <div v-if="openPositions" class="flex items-baseline justify-between gap-3">
              <dt class="text-gray-500">Open jobs</dt>
              <dd class="text-right font-medium">{{ openPositions }}</dd>
            </div>
          </dl>
        </template>
      </BaseCard>

      <BaseCard v-if="generalInfo.length">
        <template #content>
          <p class="mb-4 border-b border-primary-500 pb-2 text-lg font-medium">At a glance</p>
          <dl class="grid grid-cols-2 gap-x-4 gap-y-4">
            <div v-for="info in generalInfo" :key="info.name" class="min-w-0">
              <dt class="text-xs uppercase tracking-wide text-gray-500">{{ info.name }}</dt>
              <dd class="break-words font-medium">{{ info.details }}</dd>
            </div>
          </dl>
        </template>
      </BaseCard>

      <BaseCard v-if="qrCode">
        <template #content>
          <div class="flex items-center gap-4">
            <BaseImage :src="qrCode" preview alt="qr-code" pt:root="block shrink-0" pt:image="h-24 w-24 rounded-md" />
            <div>
              <p class="font-semibold">Start the job interview</p>
              <p class="mt-1 text-sm text-gray-500">
                Scan the job code with the Find &amp; Hire app to begin right away.
              </p>
            </div>
          </div>
        </template>
      </BaseCard>

      <JobAdCompanyInfo v-if="showInfo" :job="jobAdDetail" />
    </aside>

    <!-- ─── The ad itself, as one document instead of four stacked cards ─── -->
    <BaseCard v-if="contentSections.length" class="lg:col-span-2 lg:col-start-1 lg:row-start-2">
      <template #content>
        <div v-for="(section, index) in contentSections" :key="section.title" :class="[index ? 'mt-8' : '']">
          <p class="mb-4 border-b border-primary-500 pb-2 text-xl font-medium">{{ section.title }}</p>
          <BaseEditor pt:toolbar="hidden" :defaultValue="section.body" readonly />
        </div>
      </template>
    </BaseCard>
  </div>

  <JobApplyDialog v-if="jobAdDetail" :isModalOpen="isApplyDialogOpen" :job="jobAdDetail" @toggleModal="toggleApply" />
  <slot name="controls" />
</template>

<script setup lang="ts">
import type { JobAdDetail } from '~/ts/types/job.types'
import noLogo from '~/assets/images/company/no-logo.png'

const { getJobAdById } = useJobStore()
const loading = ref<boolean>(false)
const router = useRouter()
const BFStore = useBusinessProfileStore()
const authStore = useAuthStore()
const { verification_token, isLoggedIn, isRecruiter, userEmail } = storeToRefs(authStore)
const jobAdDetail = ref<JobAdDetail['JobAd'][0] | undefined>(undefined)
const activeJobs = ref<JobAdDetail['ActiveJobs']>([])
const isApplyDialogOpen = ref<boolean>(false)

const company = ref<JobAdDetail['JobAd'][0]['companyProfile'][0] | undefined>(undefined)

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

const companyName = computed(() => company.value?.compName || jobAdDetail.value?.companyName || '')

const companyProfileLink = computed(() =>
  BFStore.businessProfilePublic?.published ? `/recruiter/businessProfilePublic/${company.value?.companyId}` : '',
)

const publishedAgo = computed(() => {
  const published = jobAdDetail.value?.publishDate?.$date || jobAdDetail.value?.createdDate?.$date
  return published ? getTimeAgo(published) : ''
})

// Stored as e.g. "100-249 Employees"; the row is already labelled Employees.
const employeeCount = computed(() => company.value?.numberofEmployees?.replace(/\s*employees\s*$/i, '') || '')

// Grouped by `activ` server-side, so the true bucket is the count of live ads.
const openPositions = computed(() => activeJobs.value.find(group => group._id?.activ)?.count)

const galleryImages = computed(() => (jobAdDetail.value?.previewImages ?? []).filter(Boolean).slice(0, 4))

// A booking can be flagged as a connected product without a job code ever being
// generated, so the code — not the flag — decides whether this block has content.
const qrCode = computed(() => jobAdDetail.value?.Jobcode?.[0]?.qr_code || '')

const hasApplied = computed(
  () => !!userEmail.value && !!jobAdDetail.value?.appliedCandidateEmail?.includes(userEmail.value),
)

const salary = computed(() => {
  const amount = jobAdDetail.value?.salary?.trim()
  if (!amount) return ''
  return jobAdDetail.value?.salaryType ? `${amount} per ${jobAdDetail.value.salaryType}` : amount
})

const highlights = computed(() =>
  [
    { icon: 'pi-map-marker', label: jobAdDetail.value?.jobLocation },
    { icon: 'pi-calendar-clock', label: jobAdDetail.value?.employmentType },
    { icon: 'pi-briefcase', label: jobAdDetail.value?.careerStage },
    { icon: 'pi-wallet', label: salary.value },
  ].filter(highlight => !!highlight.label),
)

// Empty fields are dropped rather than rendered as a dash — a spec sheet full of
// placeholders is what made the old grid read as unfinished.
const generalInfo = computed(() =>
  [
    { name: 'Employment type', details: jobAdDetail.value?.employmentType },
    { name: 'Position', details: jobAdDetail.value?.position },
    { name: 'Career stage', details: jobAdDetail.value?.careerStage },
    { name: 'Graduation', details: jobAdDetail.value?.graduationType },
    {
      name: 'Field of activity',
      details: Array.isArray(jobAdDetail.value?.fieldOfActivity)
        ? jobAdDetail.value.fieldOfActivity.join(', ')
        : undefined,
    },
    { name: 'Industry', details: jobAdDetail.value?.businessType?.[0] },
    { name: 'Location', details: jobAdDetail.value?.jobLocation },
    { name: 'Salary', details: salary.value },
  ].filter(info => !!info.details?.trim()),
)

// Quill wraps even "empty" fields in markup, so strip tags before deciding
// whether a section has anything worth a heading.
const hasContent = (html?: string) =>
  !!html
    ?.replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim()

// Ads created through the AI wizard are stored as plain text with `- ` bullets, so the
// body has to be turned into markup before Quill collapses its newlines into one run-on
// paragraph — see `ensureRichText`.
const contentSections = computed(() =>
  [
    {
      title: companyName.value ? `About ${companyName.value}` : 'About the company',
      body: ensureRichText(jobAdDetail.value?.presentYourCompany),
    },
    { title: 'Tasks', body: ensureRichText(jobAdDetail.value?.taskDescription) },
    { title: 'Qualification', body: ensureRichText(jobAdDetail.value?.requiredQualification) },
    { title: 'Benefits', body: ensureRichText(jobAdDetail.value?.employeeBenefits) },
  ].filter(section => hasContent(section.body)),
)

const handleApply = () => {
  if (isLoggedIn.value) {
    isApplyDialogOpen.value = true
  } else {
    router.push('/signup/login?toJS=true')
  }
}

const toggleApply = (state: boolean) => {
  isApplyDialogOpen.value = state
}

onMounted(async () => {
  try {
    loading.value = true
    const res = await getJobAdById({
      bookingId: props.bookingId,
      companyId: props.companyId,
    })
    await BFStore.getPublicProfile(props.companyId, verification_token.value ? false : true)
    jobAdDetail.value = res?.JobAd[0]
    activeJobs.value = res?.ActiveJobs ?? []
    company.value = jobAdDetail.value?.companyProfile[0]
    loading.value = false
  } catch (e) {
    console.log('e: ', e)
    loading.value = false
  }
})
</script>

<style scoped>
/* The ad copy is displayed through a read-only Quill instance. Strip the editor
   chrome and its own type scale so the sections read as prose, not form fields. */
:deep(.ql-container) {
  border: none;
  font-family: inherit;
  font-size: inherit;
}
:deep(.ql-editor) {
  padding: 0;
  line-height: 1.6;
}
/* Preflight zeroes block margins, so give the paragraphs and lists their air back. */
:deep(.ql-editor > * + *) {
  margin-top: 0.5rem;
}
</style>
