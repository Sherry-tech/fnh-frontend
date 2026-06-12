<template>
  <div v-auto-animate>
    <div class="mb-4 flex flex-wrap items-start justify-between gap-4 border-b pb-4">
      <div>
        <h4 class="text-xl font-semibold">{{ companyInfo?.compName || '--' }}</h4>
        <div class="mt-2 text-sm text-surface-600">
          <p>{{ companyInfo?.compType || '--' }}</p>
          <p>{{ companyInfo?.numberofEmployees || '--' }}</p>
          <p>ID: {{ companyId }}</p>
        </div>
      </div>
      <div class="flex flex-wrap gap-3">
        <BaseButton outlined @click="router.push('/admin/companies')">
          {{ $t('admin.backToCompanyList') }}
        </BaseButton>
        <BaseButton severity="secondary" @click="showModalFeatures = true">
          {{ $t('admin.features') }}
        </BaseButton>
        <BaseButton @click="showModalBooking = true">
          {{ $t('admin.bookProduct') }}
        </BaseButton>
      </div>
    </div>

    <AdminCompanyBreadcrumbs :users="users" :products="products" />

    <BaseDialog v-model:visible="showModalBooking" modal :header="$t('admin.bookProduct')" class="w-full max-w-3xl">
      <AdminBookJobCode @close-popup="showModalBooking = false" />
    </BaseDialog>

    <BaseDialog v-model:visible="showModalFeatures" modal :header="$t('admin.features')" class="w-full max-w-xl">
      <AdminActivateFeatures
        v-if="companyInfo"
        :companyInfo="companyInfo"
        @close-popup="showModalFeatures = false"
        @updated="getCompanyInfo"
      />
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  users: unknown[]
  products: unknown[]
}>()

const adminStore = useAdminStore()
const route = useRoute()
const router = useRouter()
const { companyInfo } = storeToRefs(adminStore)

const companyId = computed(() => String(route.params.companyId))
const showModalBooking = ref(false)
const showModalFeatures = ref(false)

const getCompanyInfo = async () => {
  await adminStore.getCompanyInfoByCompanyId(companyId.value)
}

onBeforeMount(() => {
  getCompanyInfo()
})
</script>
