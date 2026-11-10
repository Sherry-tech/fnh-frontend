<template>
  <Loading v-for="i in 3" v-if="loading" />
  <div v-else>
    <BaseSection :title="$t('jobManagement.categories')" :border="false">
      <template #icons>
        <BaseButton severity="secondary" :label="$t('jobManagement.newCategory')" @click="openCategoryModal" />
      </template>
    </BaseSection>

    <BaseSection class="mt-4" v-for="category in categoricProducts" :key="category._id.$oid">
      <RecruiterJMCategory
        :title="category.categoryName"
        :categoryNo="category.categoryNo"
        :company-id="recruiterInfo?.corporateInfo.companyId!"
        :category="category"
        @delete="deleteCategory"
      >
        <BaseIcon class="prime cursor-pointer text-2xl text-secondary-500 prime-plus" @click="bookProduct(category)" />
      </RecruiterJMCategory>
      <BaseTable :tableData="category.products!" :columns="columns" forCI>
        <template #options="{ data, index }">
          <div class="flex items-center justify-end gap-2">
            <i
              v-if="index !== 0"
              class="pi pi-arrow-up cursor-pointer"
              style="font-size: 1rem"
              v-tooltip.top="t('jobManagement.moveUp')"
              @click="moveProductUp(category, data, index)"
            />
            <i
              v-if="index !== category.products.length - 1"
              class="pi pi-arrow-down cursor-pointer"
              v-tooltip.top="t('jobManagement.moveDown')"
              style="font-size: 1rem"
              @click="moveProductDown(category, data, index)"
            />
            <i
              class="pi pi-pencil cursor-pointer"
              v-tooltip.top="t('global.general.edit')"
              @click="data.productType !== 'jobcode' ? navigateToEdit(data) : ''"
              style="font-size: 1rem"
            />
            <i
              v-if="data.JobCode.length"
              class="pi pi-download cursor-pointer"
              style="font-size: 1rem"
              v-tooltip.top="t('jobManagement.downloadQRCode')"
              @click="openJobCodeDialog(data)"
            />
            <i
              class="pi pi-users cursor-pointer"
              v-tooltip.top="t('jobManagement.openCandidateManagement')"
              @click="navigateToCM(data)"
              style="font-size: 1rem"
            />
            <i class="pi pi-trash" style="font-size: 1rem" v-tooltip.top="t('global.general.delete')" @click="deleteProduct(data)" />
          </div>
        </template>
      </BaseTable>
    </BaseSection>
  </div>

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

  <RecruiterJMCreateProduct
    :forCI="true"
    :purchased-products="[]"
    :category-no="selectedCategory"
    :visible="isModalVisible"
    @close="() => (isModalVisible = false)"
    @addProduct="addProduct"
    :company-id="recruiterInfo?.corporateInfo.companyId!"
  />

  <BaseDialog
    v-model:visible="showCategoryModal"
    dismissableMask
    :header="$t('jobManagement.createCategory')"
    pt:title="text-left"
    pt:content="flex items-center justify-center flex-col p-6"
  >
    <BaseInput name="category" :label="$t('jobManagement.categoryName')" type="text" v-model="categoryName" />
    <template #footer>
      <div class="flex justify-end gap-2">
        <BaseButton :label="$t('global.general.cancel')" @click="showCategoryModal = false" />
        <BaseButton
          severity="secondary"
          :label="$t('global.buttons.ok')"
          :disabled="!categoryName"
          @click="createCategory(categoryName)"
        />
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import useJobManagementStore from '~/stores/jobManagementStore'
import type { Category } from '~/ts/types/booking.types'
import type { Jobcode } from '~/ts/types/jobcode.types'
import type { Product } from '~/ts/types/jobManagement.types'

const JMStore = useJobManagementStore()
const { showSuccess, showInfo, showError } = useMetruToast()
const showJobCodeDialog = ref(false)
const showDownload = ref<boolean>(false)
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const selectedJC = ref<Jobcode | null>(null)
const selectedJobCodeId = ref('')
const categoryName = ref<string>('')
const selectedJobCodeLink = ref('')
const isModalVisible = ref<boolean>(false)
const selectedCategory = ref<number>()
const showCategoryModal = ref<boolean>(false)
const { categoryList, activeList, inactiveList } = storeToRefs(JMStore)
const categoricProducts = ref<(Category & { products: Product[] })[]>([])
const loading = ref<boolean>(false)
const { confirm } = useConfirm()
const { t } = useI18n()

const columns = computed(() => [
  { field: 'jobTitle', header: t('jobManagement.jobTitle'), sortable: true, style: 'width:350px' },
  { field: 'productType', header: t('jobManagement.productType'), sortable: true, style: 'width:300px' },
  { field: 'status', header: t('jobManagement.status'), sortable: true },
  { field: 'applications', header: t('jobManagement.applications'), sortable: true },
  { field: 'options', header: t('jobManagement.options'), template: true },
])
const { $dayjs } = useNuxtApp()

onMounted(() => {
  fetch()
})

const emit = defineEmits(['openConfigureDialog'])

const fetch = async () => {
  loading.value = true
  await JMStore.getCategoryList(recruiterInfo.value?.corporateInfo.companyId!)
  await JMStore.getActiveList()
  await JMStore.getInactiveList()
  loading.value = false
  mapProducts()
}

const mapProducts = () => {
  const products = [...activeList.value, ...inactiveList.value]

  for (var i = 0; i < products.length; i++) {
    const jobcode = products[i].JobCode.length > 0 && products[i].JobCode[0]
    const jobad = products[i].JobAd.length > 0 && products[i].JobAd[0]

    let publishedDate: Date | null = null

    if (jobcode && jobcode.publishDate) {
      publishedDate = $dayjs(jobcode.publishDate.$date).toDate()
    }
    if (jobad && jobad.publishDate) {
      publishedDate = $dayjs(jobad.publishDate.$date).toDate()
    }

    let runtime = products[i].runTime
    const remTime = getRemainingRuntime(publishedDate!, runtime)

    products[i].views = jobcode ? jobcode.qr_count : jobad ? jobad.jobAdViewCount : 0
    products[i].applications = jobcode ? jobcode.candidate_count : jobad ? jobad.appliedCandidateEmail.length : 0
    products[i].jobTitle = jobcode ? jobcode.jobcode_title : jobad ? jobad.jobTitle : ''
    products[i].remTime = `${remTime} ${remTime > 1 ? t('jobManagement.days') : t('jobManagement.day')}`
    products[i].status = products[i].isActive ? 'Active' : 'Inactive'
  }

  const _categoricProducts = products.reduce(
    (acc, curr) => {
      if (acc[curr.categoryNo]) {
        acc[curr.categoryNo].push(curr)
      } else {
        acc[curr.categoryNo] = []
        acc[curr.categoryNo].push(curr)
      }
      return acc
    },
    {} as Record<number, Product[]>,
  )

  categoricProducts.value = categoryList.value.map(category => {
    return {
      ...category,
      products: _categoricProducts[category.categoryNo]
        ? _categoricProducts[category.categoryNo].sort((a, b) => a.categorySerial - b.categorySerial)
        : [],
    }
  })
}

const navigateToEdit = async (data: any) => {
  if (data.JobAd.length || data.JobCode.length || (data.productType as string).toLowerCase() === 'jobad') {
    navigateTo({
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
  } else {
    emit('openConfigureDialog', data)
  }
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

const moveProductDown = async (category: Category & { products: Product[] }, product: Product, index: number) => {
  try {
    await JMStore.reorderCategoryProduct({
      companyId: recruiterInfo.value?.corporateInfo.companyId,
      categoryNo: product.categoryNo,
      oldCategorySerial: product.categorySerial,
      oldSerialBookingId: product.bookingId,
      newCategorySerial: category.products[index + 1].categorySerial,
    })
    showSuccess({ message: t('jobManagement.productMovedSuccess') })
    // Swap serial numbers of the two products being moved
    let currentProductSerial = product.categorySerial
    const updatedproducts = [...categoricProducts.value]
    const indx = updatedproducts.findIndex(cat => cat.categoryNo === category.categoryNo)

    updatedproducts[indx].products[index].categorySerial = updatedproducts[indx].products[index + 1].categorySerial
    updatedproducts[indx].products[index + 1].categorySerial = currentProductSerial
    updatedproducts[indx].products = updatedproducts[indx].products.sort((a, b) => a.categorySerial - b.categorySerial)
    categoricProducts.value = [...updatedproducts]
  } catch (e) {
    console.error(e)
  }
}

const moveProductUp = async (category: Category & { products: Product[] }, product: Product, index: number) => {
  try {
    await JMStore.reorderCategoryProduct({
      companyId: recruiterInfo.value?.corporateInfo.companyId,
      categoryNo: product.categoryNo,
      oldCategorySerial: product.categorySerial,
      oldSerialBookingId: product.bookingId,
      newCategorySerial: category.products[index - 1].categorySerial,
    })
    showSuccess({ message: t('jobManagement.productMovedSuccess') })
    // Swap serial numbers of the two products being moved
    let currentProductSerial = product.categorySerial
    const updatedproducts = [...categoricProducts.value]
    const indx = updatedproducts.findIndex(cat => cat.categoryNo === category.categoryNo)

    updatedproducts[indx].products[index].categorySerial = updatedproducts[indx].products[index - 1].categorySerial
    updatedproducts[indx].products[index - 1].categorySerial = currentProductSerial
    updatedproducts[indx].products = updatedproducts[indx].products.sort((a, b) => a.categorySerial - b.categorySerial)
    categoricProducts.value = [...updatedproducts]
  } catch (e) {
    console.error(e)
  }
}

const openJobCodeDialog = (data: any) => {
  const jobCode = data.JobCode?.[0]
  selectedJC.value = jobCode
  selectedJobCodeId.value = jobCode?.bookingId || ''
  selectedJobCodeLink.value = jobCode ? `${window.location.origin}/job-interview/${jobCode._id.$oid}` : ''
  showJobCodeDialog.value = true
}

// Reset on open (not close) so every way of dismissing the dialog — Cancel, mask click, Esc, success — starts fresh.
const openCategoryModal = () => {
  categoryName.value = ''
  showCategoryModal.value = true
}

const createCategory = async (name: string) => {
  if (JMStore.isCategoryNameTaken(name)) {
    showError({ message: t('jobManagement.category.duplicateName') })
    return
  }
  try {
    const category = await JMStore.createCategory({
      categoryName: name,
      companyId: recruiterInfo.value?.corporateInfo.companyId!,
    })
    categoryList.value = [...categoryList.value, category![0]]
    mapProducts()
    showSuccess({ message: t('jobManagement.categoryCreated') })
    showCategoryModal.value = false
  } catch (e) {
    console.log('error', e)
  }
}

const addProduct = () => {
  fetch()
  showSuccess({ message: t('jobManagement.addProductSuccess') })
}

function copyJobCodeLink() {
  navigator.clipboard.writeText(selectedJobCodeLink.value)
  showInfo({ message: t('jobManagement.linkCopied') })
}

const bookProduct = (category: Category) => {
  isModalVisible.value = true
  selectedCategory.value = category.categoryNo
}

const deleteCategory = (categoryNo: number) => {
  categoryList.value = categoryList.value.filter(cat => cat.categoryNo !== categoryNo)
  mapProducts()
}

const deleteProduct = async (data: Product) => {
  try {
    const confirmResponse = await confirm({
      title: t('jobManagement.deleteProduct'),
      message: t('jobManagement.deleteProductText'),
    })
    if (confirmResponse.rejected) return
    await JMStore.deleteProduct(data.bookingId)
    const updatedProducts = [...categoricProducts.value]
    const index = updatedProducts.findIndex(cat => cat.categoryNo === data.categoryNo)
    categoricProducts.value[index].products = categoricProducts.value[index].products.filter(
      prod => prod.bookingId !== data.bookingId,
    )
    categoricProducts.value = updatedProducts
    showSuccess({ message: t('jobManagement.deleteProductSuccess') })
  } catch (e) {
    console.error(e)
  }
}
</script>
