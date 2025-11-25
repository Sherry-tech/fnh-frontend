<template>
  <BaseDialog
    :visible="visible"
    dismissableMask
    :header="$t('jobManagement.bookProduct')"
    pt:title="text-left"
    :pt="dialogPassThrough"
    pt:content="flex items-center justify-center flex-col p-6"
  >
    <BaseSelect
      name="language"
      :label="$t('jobManagement.selectProduct')"
      required
      v-model="selectedProduct"
      option-value="value"
      :options="availableProducts!"
      :default-value="availableProducts![0].value"
    />
    <template #footer>
      <div class="flex justify-end gap-2">
        <BaseButton :label="$t('global.general.cancel')" @click="emit('close')" />
        <BaseButton severity="secondary" :label="$t('global.buttons.ok')" @click="bookProduct" />
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import useJobManagementStore from '~/stores/jobManagementStore'

const JMStore = useJobManagementStore()

const emit = defineEmits(['close', 'addProduct'])

const props = defineProps<{
  visible: boolean
  forCI: boolean
  categoryNo?: number
  purchasedProducts: any[]
  companyId: string
}>()

const products = [
  {
    label: 'Jobcode Pro',
    value: {
      productName: 'Jobcode Pro',
      runTime: 0,
      applicantLimit: 50,
      companyId: '',
      productType: 'Jobcode',
      quantity: 1,
      isPrecire: true,
      jobReelTag: false,
      isConnectedProduct: false,
      categoryNo: props.categoryNo,
    },
  },
  {
    label: 'Jobcode',
    value: {
      productName: 'Jobcode',
      runTime: 0,
      applicantLimit: 50,
      companyId: '',
      productType: 'Jobcode',
      quantity: 1,
      isPrecire: false,
      jobReelTag: false,
      isConnectedProduct: false,
      categoryNo: props.categoryNo,
    },
  },
  {
    label: 'JobAd',
    value: {
      productName: 'JobAd',
      runTime: 0,
      applicantLimit: 50,
      companyId: '',
      productType: 'Job Advertisement',
      quantity: 1,
      isPrecire: false,
      jobReelTag: true,
      isConnectedProduct: false,
      categoryNo: props.categoryNo,
    },
  },
  {
    label: 'JobAd +',
    value: {
      productName: 'JobAd +',
      runTime: 0,
      applicantLimit: 50,
      companyId: '',
      productType: 'Job Advertisement',
      quantity: 1,
      isPrecire: false,
      jobReelTag: true,
      isConnectedProduct: true,
      categoryNo: props.categoryNo,
    },
  },
]

const availableProducts = computed(() => {
  if (props.forCI) {
    return products
      .filter(prod => prod.label !== 'Jobcode Pro')
      .map(prod => {
        prod.value.categoryNo = props.categoryNo
        prod.value.companyId = props.companyId
        return prod
      })
  } else {
    const prods = products
      .filter(prod => props.purchasedProducts.includes(prod.label))
      .map(prod => {
        prod.value.runTime = 90
        prod.value.companyId = props.companyId
        return prod
      })
    console.log('prods: ', prods)
    return prods
  }
})

const selectedProduct = ref(availableProducts.value?.length ? availableProducts.value![0].value : null)

const handleCloseButtonClick = () => {
  emit('close')
}

const dialogPassThrough = {
  headerActions: {
    onClick: handleCloseButtonClick,
  },
}

const bookProduct = async () => {
  if (!selectedProduct.value) return
  try {
    await JMStore.createProduct(selectedProduct.value)
    await JMStore.getInactiveList()
    emit('addProduct')
    emit('close')
  } catch (e) {
    console.log('error', e)
  }
}
</script>
