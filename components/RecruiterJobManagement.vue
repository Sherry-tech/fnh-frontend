<template>
  <Loading v-for="i in 3" v-if="loading" />
  <div v-else>
    <BaseSection :title="$t('jobManagement.title')" :border="false">
      <template #icons>
        <div class="flex items-center gap-6">
          <div class="flex cursor-pointer items-center gap-2" @click="showContactDialog = true">
            <i class="pi pi-envelope text-base" />
            <span>{{ $t('global.general.contactUs') }}</span>
          </div>
          <InfoVideo video-name="JM" />
        </div>
      </template>
    </BaseSection>
    <div v-if="!showArchive">
      <BaseSection class="mt-4" titleStyles="!font-semibold text-xl" :title="$t('jobManagement.inactiveProducts')">
        <template #icons>
          <BaseIcon
            v-if="purchasedProducts.length"
            class="prime cursor-pointer text-2xl text-secondary-500 prime-plus"
            @click="isModalVisible = true"
          />
        </template>
        <BaseTable
          :tableData="mappedInactiveList"
          :columns="inactiveColumns"
          :emptyMessage="$t('jobManagement.noInactiveProducts')"
          :key="locale"
        >
          <template #options="{ data, index }">
            <div class="flex items-center justify-center gap-1.5">
              <BaseIcon
                v-tooltip.top="$t('global.general.edit')"
                v-if="data.JobAd.length || data.JobCode.length"
                @click="navigateToJobEdit(data)"
                class="cursor-pointer text-sm prime-pencil"
              />
              <BaseIcon
                v-tooltip.top="$t('jobManagement.create')"
                v-else
                @click="navigateToJobEdit(data, true)"
                class="cursor-pointer text-sm prime-external-link"
              />
            </div>
          </template>
        </BaseTable>
      </BaseSection>

      <BaseSection class="mt-4">
        <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.activeProducts') }}</div>
        <BaseTable
          :tableData="mappedActiveList"
          :columns="activeColumns"
          :emptyMessage="$t('jobManagement.noActiveProducts')"
          :key="locale"
        >
          <template #options="{ data, index }">
            <!-- Up to four actions share this cell; gap-2 ran them together into one strip of
                 icons that was hard to aim at, so keep them a comfortable click apart. -->
            <div class="flex items-center justify-center gap-4">
              <i
                v-tooltip.top="$t('global.general.edit')"
                class="pi pi-pencil cursor-pointer"
                @click="navigateToJobEdit(data)"
                style="font-size: 1rem"
              />
              <i
                v-if="data.JobCode.length"
                class="pi pi-copy cursor-pointer"
                style="font-size: 1rem"
                v-tooltip.top="$t('jobManagement.clone.tooltip')"
                @click="openCloneDialog(data)"
              />
              <i
                v-if="data.JobCode.length"
                class="pi pi-download cursor-pointer"
                style="font-size: 1rem"
                v-tooltip.top="$t('jobManagement.downloadQRCode')"
                @click="openJobCodeDialog(data)"
              />
              <i
                v-tooltip.top="$t('jobManagement.openCandidateManagement')"
                class="pi pi-users cursor-pointer"
                @click="navigateToCM(data)"
                style="font-size: 1rem"
              />
            </div>
          </template>
        </BaseTable>
      </BaseSection>

      <BaseSection class="mt-4">
        <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.expiredProducts') }}</div>
        <BaseTable
          :tableData="mappedExpiredList"
          :columns="expiredColumns"
          :emptyMessage="$t('jobManagement.noExpiredProducts')"
          :key="locale"
        >
          <template #options="{ data, index }">
            <div class="flex items-center justify-center gap-2">
              <i
                v-tooltip.top="$t('jobManagement.openCandidateManagement')"
                class="pi pi-users cursor-pointer"
                @click="navigateToCM(data)"
                style="font-size: 1rem"
              />
            </div>
          </template>
        </BaseTable>
      </BaseSection>

      <div class="flex items-center justify-center">
        <BaseButton
          :label="$t('jobManagement.showArchive')"
          class="mt-2"
          severity="secondary"
          @click="showArchive = !showArchive"
        />
      </div>
    </div>

    <div v-else>
      <BaseSection class="mt-4">
        <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.archiveProduct') }}</div>
        <BaseTable :tableData="mappedArchivedList" :columns="expiredColumns">
          <template #options="{ data, index }">
            <div class="flex items-center gap-1.5">
              <i
                v-tooltip.top="$t('global.general.edit')"
                class="pi pi-pencil cursor-pointer"
                style="font-size: 1rem"
                @click="navigateToJobEdit(data)"
              />
              <i
                v-tooltip.top="$t('jobManagement.openCandidateManagement')"
                class="pi pi-users cursor-pointer"
                style="font-size: 1rem"
                @click="navigateToCM(data)"
              />
              <i class="pi pi-trash cursor-pointer" style="font-size: 1rem" />
            </div>
          </template>
        </BaseTable>
      </BaseSection>
      <div class="flex items-center justify-center">
        <BaseButton
          :label="$t('global.general.back')"
          class="mt-2"
          severity="secondary"
          @click="showArchive = !showArchive"
        />
      </div>
    </div>
  </div>

  <RecruiterJMCreateProduct
    v-if="purchasedProducts.length"
    :forCI="false"
    :purchased-products="purchasedProducts"
    :visible="isModalVisible"
    @close="() => (isModalVisible = false)"
    :company-id="recruiterInfo!.corporateInfo.companyId"
  />

  <RecruiterJMCloneJobcode
    :visible="showCloneDialog"
    :source="cloneSource"
    :can-book-product="!!purchasedProducts.length"
    :company-id="recruiterInfo!.corporateInfo.companyId"
    @close="showCloneDialog = false"
    @book-product="isModalVisible = true"
    @cloned="handleCloned"
  />

  <BaseDialog
    v-model:visible="showJobCodeDialog"
    pt:title="text-left"
    dismissableMask
    :header="$t('jobManagement.download QR')"
  >
    <div class="flex flex-col items-center gap-4 p-4">
      <div class="flex w-full flex-col items-center gap-6 rounded bg-gray-100 p-4 sm:flex-row">
        <BaseQRCode :url="selectedJobCodeLink" download />

        <div class="flex w-full min-w-0 flex-1 flex-col gap-2">
          <div>
            <span class="font-bold">JobCode ID:</span>
            <span class="ml-2">{{ selectedJobCodeId }}</span>
          </div>
          <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
            <span class="shrink-0 font-bold">JobCode Link:</span>
            <div class="flex min-w-0 flex-1 items-center gap-2">
              <BaseInput name="link" type="text" v-model="selectedJobCodeLink" readonly class="min-w-0 flex-1" />
              <BaseIcon class="shrink-0 cursor-pointer text-xl prime-copy" @click="copyJobCodeLink" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </BaseDialog>

  <BaseDialog
    v-model:visible="showContactDialog"
    pt:title="text-left mr-4"
    dismissableMask
    :header="$t('jobManagement.contactHeader')"
  >
    <form @submit.prevent="submitContactForm" class="flex flex-col gap-4">
      <BaseInput name="name" type="text" :placeholder="$t('jobManagement.contactNamePlaceholder')" />
      <BaseInput name="email" type="text" :placeholder="$t('jobManagement.contactEmailPlaceholder')" />
      <BaseInput name="phone" type="text" :placeholder="$t('jobManagement.contactPhonePlaceholder')" />
      <BaseTextarea name="message" :placeholder="$t('jobManagement.contactMessagePlaceholder')" rows="4" />
      <div class="mt-2 flex justify-end gap-4">
        <BaseButton
          :label="$t('global.general.cancel')"
          type="button"
          severity="secondary"
          @click="showContactDialog = false"
        />
        <BaseButton :label="$t('global.general.send')" :loading="sendingMail" type="submit" />
      </div>
    </form>
  </BaseDialog>
</template>

<script setup lang="ts">
import useJobManagementStore from '~/stores/jobManagementStore'
import type { Jobcode } from '~/ts/types/jobcode.types'
import type { Product } from '~/ts/types/jobManagement.types'
import * as yup from 'yup'

const { $dayjs } = useNuxtApp()
const showContactDialog = ref(false)
const JMStore = useJobManagementStore()
const { sendMail } = useAuthStore()
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const { activeList, inactiveList, archiveList, expiredList } = storeToRefs(JMStore)
const { getActiveList, getInactiveList, getExpiredList, getArchiveList } = JMStore
const { showInfo, showSuccess } = useMetruToast()
const { t, locale } = useI18n()
const isModalVisible = ref<boolean>(false)
const showJobCodeDialog = ref(false)
const showCloneDialog = ref(false)
const cloneSource = ref<Product | null>(null)
const loading = ref<boolean>(false)
const sendingMail = ref<boolean>(false)
const showDownload = ref<boolean>(false)
const selectedJC = ref<Jobcode | null>(null)
const selectedJobCodeId = ref('')
const selectedJobCodeLink = ref('')

const emit = defineEmits(['openConfigureDialog'])

watch(locale, newVal => {
  console.log('newVal: ', newVal)
})

const { handleSubmit, setValues } = useForm({
  validationSchema: toTypedSchema(
    // The contact-form messages live under JAInfo.validation in lang/<code>/jobManagement.json;
    // `jobManagement.validation.*` does not exist, so the raw key path used to show as the error.
    yup.object({
      name: yup.string().required(t('jobManagement.JAInfo.validation.nameRequired')),
      email: yup
        .string()
        .email(t('jobManagement.JAInfo.validation.emailInvalid'))
        .required(t('jobManagement.JAInfo.validation.emailRequired')),
      phone: yup.string().required(t('jobManagement.JAInfo.validation.phoneRequired')),
      message: yup.string().required(t('jobManagement.JAInfo.validation.messageRequired')),
    }),
  ),
})

const purchasedProducts = computed(() => {
  const info = recruiterInfo.value!
  let products: string[] = []
  if (info.jaPlusEnabled) products.push('JobAd +')
  if (info.jcProEnabled) products.push('Jobcode Pro')
  console.log('products: ', products)
  return products
})

onMounted(async () => {
  loading.value = true
  await Promise.all([getActiveList(), getInactiveList(), getExpiredList(), getArchiveList()])
  loading.value = false
  setValues({
    name: `${recruiterInfo.value?.firstName} ${recruiterInfo.value?.lastName}`,
    email: recruiterInfo.value?.email,
  })
})

const submitContactForm = handleSubmit(async values => {
  try {
    console.log('values', values)
    sendingMail.value = true
    await sendMail({ name: values.name, email: values.email, message: values.message })
    sendingMail.value = false
    showSuccess({ message: t('jobManagement.contactSuccess') })
    showContactDialog.value = false
  } catch (e) {
    console.error(e)
  }
})

/**
 * A plain "JobAd" is the only product with no interview at all — its editor is the job-ad wizard
 * (`jobEdit.vue` branches on `mainProduct === 'Job Advertisement'`) and it has no jobcode step.
 * "JobAd +" is excluded here on purpose: it *is* a job ad, but being a connected product it carries
 * a jobcode of its own (step 4), so questions are meaningful there.
 */
const isPlainJobAd = (data: any) =>
  !data.isConnectedProduct &&
  (data.mainProduct === 'Job Advertisement' ||
    String(data.productType ?? '')
      .toLowerCase()
      .startsWith('jobad'))

const navigateToJobEdit = async (data: any, configure: boolean = false) => {
  // The AI wizard's whole output is interview questions, and it saves them as a *jobcode* on this
  // booking (`useAIJobcodeSave`) — on a plain job ad that is not just useless but wrong, so send
  // the recruiter straight into the job-ad editor. `RecruiterJobManagementCI` already does this.
  if (configure && !isPlainJobAd(data)) {
    emit('openConfigureDialog', data)
    return
  }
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

const navigateToCM = async (data: any) => {
  const jobcodeId = data.JobCode.length > 0 ? data.JobCode[0]._id.$oid : null
  const jobadId = data.JobAd.length > 0 ? data.JobAd[0]._id.$oid : null

  await navigateTo({
    path: '/recruiter/candidateManagement',
    query: {
      jobadId,
      jobcodeId,
      bookingId: data.bookingId,
      companyId: data.companyId.$oid,
      jobTitle: jobcodeId ? data.JobCode[0].jobcode_title : jobadId ? data.JobAd[0].jobTitle : '',
    },
  })
}

function openCloneDialog(data: Product) {
  cloneSource.value = data
  showCloneDialog.value = true
}

/**
 * The clone lands on an unpublished booking, so only the inactive list changes — the source stays
 * active and untouched. Deliberately not refreshing the active list too: `mappedActiveList` pushes
 * timed-out products into `expiredList` as a side effect, so every recompute would duplicate rows
 * in the Expired table.
 *
 * The refreshed list is also what the editor needs: the clone's row carries the product flags
 * (`mainProduct`, `isPrecire`, `isConnectedProduct`, …) that `jobEdit` branches on. With it in
 * hand, open the new jobcode right away so the recruiter can keep working instead of hunting for
 * the new row among the inactive products.
 */
const handleCloned = async (bookingId: number | string) => {
  try {
    await getInactiveList()
    const clone = inactiveList.value.find(product => String(product.bookingId) === String(bookingId))
    if (clone) await navigateToJobEdit(clone)
  } catch (e) {
    console.error(e)
  }
}

// Show dialog and set data when download icon is clicked
function openJobCodeDialog(data: any) {
  const jobCode = data.JobCode?.[0]
  selectedJC.value = jobCode
  selectedJobCodeId.value = jobCode?.bookingId || ''
  selectedJobCodeLink.value = jobCode ? `${window.location.origin}/job-interview/${jobCode._id.$oid}` : ''
  showJobCodeDialog.value = true
}

// Copy link to clipboard
function copyJobCodeLink() {
  navigator.clipboard.writeText(selectedJobCodeLink.value)
  showInfo({ message: t('jobManagement.linkCopied') })
}

const mappedActiveList = computed(() => {
  if (activeList.value.length) {
    let activeProducts = []

    for (let i = 0; i < activeList.value.length; i++) {
      let product = activeList.value[i]
      const jobcode = product.JobCode.length > 0 && product.JobCode[0]
      const jobad = product.JobAd.length > 0 && product.JobAd[0]

      let publishedDate: Date | null = null

      if (jobcode && jobcode.publishDate) {
        publishedDate = $dayjs(jobcode.publishDate.$date).toDate()
      }
      if (jobad && jobad.publishDate) {
        publishedDate = $dayjs(jobad.publishDate.$date).toDate()
      }

      let runtime = product.runTime

      const remTime = getRemainingRuntime(publishedDate!, runtime)

      if (remTime > 0) {
        product.views = jobcode ? jobcode.qr_count : jobad ? jobad.jobAdViewCount : 0
        product.applications = jobcode ? jobcode.candidate_count : jobad ? jobad.appliedCandidateEmail.length : 0
        product.jobTitle = jobcode ? jobcode.jobcode_title : jobad ? jobad.jobTitle : ''
        product.remTime = `${remTime} ${remTime > 1 ? t('jobManagement.days') : t('jobManagement.day')}`
        activeProducts.push(product)
      } else expiredList.value.push(product)
    }
    return activeProducts
  } else return []
})

const mappedInactiveList = computed(() => {
  if (inactiveList.value.length) {
    let inactiveProducts = inactiveList.value
    for (let i = 0; i < inactiveProducts.length; i++) {
      let prod = inactiveProducts[i]
      const jobcode = prod.JobCode.length > 0 && prod.JobCode[0]
      const jobad = prod.JobAd.length > 0 && prod.JobAd[0]

      prod.purchaseDate = $dayjs(prod.bookingDate.$date).format('YYYY-MM-DD')
      // Only a product that has already been worked on carries a title — the rest are bare
      // bookings waiting to be configured, and a dash keeps that column readable instead of
      // leaving a run of empty cells.
      prod.jobTitle = (jobcode ? jobcode.jobcode_title : jobad ? jobad.jobTitle : '') || '—'
    }
    return inactiveProducts
  } else return []
})

const mappedExpiredList = computed(() => {
  if (expiredList.value.length) {
    let expiredProducts = expiredList.value
    for (var i = 0; i < expiredProducts.length; i++) {
      let prod = expiredProducts[i]

      const jobcode = prod.JobCode.length > 0 && prod.JobCode[0]
      const jobad = prod.JobAd.length > 0 && prod.JobAd[0]

      prod.views = jobcode ? jobcode.qr_count : jobad ? jobad.jobAdViewCount : 0
      prod.applications = jobcode ? jobcode.candidate_count : jobad ? jobad.jobAdViewCount : 0
      prod.jobTitle = jobcode ? jobcode.jobcode_title : jobad ? jobad.jobTitle : ''
      prod.remTime = 0
    }
    return expiredProducts
  } else return []
})

const mappedArchivedList = computed(() => {
  if (archiveList.value.length) {
    let archiveProducts = archiveList.value
    for (var i = 0; i < archiveProducts.length; i++) {
      let prod = archiveProducts[i]
      const jobcode = prod.JobCode.length > 0 && prod.JobCode[0]
      const jobad = prod.JobAd.length > 0 && prod.JobAd[0]

      prod.views = jobcode ? jobcode.qr_count : jobad ? jobad.jobAdViewCount : 0
      prod.applications = jobcode ? jobcode.candidate_count : jobad ? jobad.jobAdViewCount : 0
      prod.jobTitle = jobcode ? jobcode.jobcode_title : jobad ? jobad.jobTitle : ''
      prod.remTime = 0
    }
    return archiveProducts
  } else return []
})

const inactiveColumns = computed(() => [
  { field: 'productType', header: t('jobManagement.productType'), sortable: true },
  { field: 'jobTitle', header: t('jobManagement.jobTitle'), sortable: true },
  { field: 'purchaseDate', header: t('jobManagement.purchaseDate'), sortable: true },
  { field: 'runTime', header: t('jobManagement.runtime'), sortable: true },
  { field: 'options', header: t('jobManagement.options'), template: true },
])

const activeColumns = computed(() => [
  { field: 'productType', header: t('jobManagement.productType'), sortable: true },
  { field: 'jobTitle', header: t('jobManagement.jobTitle'), sortable: true },
  { field: 'remTime', header: t('jobManagement.runtime'), sortable: true },
  { field: 'views', header: t('jobManagement.views'), sortable: true },
  { field: 'applications', header: t('jobManagement.applications'), sortable: true },
  { field: 'options', header: t('jobManagement.options'), template: true },
])

const expiredColumns = computed(() => [
  { field: 'productType', header: t('jobManagement.productType'), sortable: true },
  { field: 'jobTitle', header: t('jobManagement.jobTitle'), sortable: true },
  { field: 'remTime', header: t('jobManagement.runtime'), sortable: true },
  { field: 'views', header: t('jobManagement.views'), sortable: true },
  { field: 'applications', header: t('jobManagement.applications'), sortable: true },
  { field: 'options', header: t('jobManagement.options'), template: true },
])

const showArchive = ref<boolean>(false)
</script>
