<template>
  <BaseCard class="mb-6">
    <template #content>
      <PrimeDataTable
        :value="tableData"
        size="small"
        rowHover
        :pt="{
          thead: 'text-2xl',
        }"
      >
        <PrimeColumn
          field="kpiName"
          :header="$t('KPI Name')"
          :pt="{ columnTitle: 'font-normal', headerCell: 'bg-white text-secondary-500' }"
        >
          <template #body="{ data }">
            <BaseInput
              :modelValue="kpiLabel(data.kpiName)"
              name="test"
              type="text"
              pt:root="outline-none border-none"
              @update:model-value="data.kpiName = $event"
            />
            <Loading v-if="isLoading" />
          </template>
        </PrimeColumn>
        <PrimeColumn
          field="kpiValue"
          :header="$t('KPI Value')"
          body-class="w-48"
          :pt="{ columnTitle: 'font-normal', headerCell: 'bg-white text-secondary-500' }"
        >
          <template #body="{ data }">
            <BaseInput v-model="data.kpiValue" name="test" type="text" />
          </template>
        </PrimeColumn>
        <PrimeColumn
          field="kpiCycle"
          :header="$t('KPI Update cycle')"
          :pt="{ columnTitle: 'font-normal', headerCell: 'bg-white text-secondary-500' }"
        >
          <template #body="{ data }">
            <BaseSelect
              v-model="data.kpiCycle"
              :initial-value="data.kpiCycle"
              :optionValue="'value'"
              :optionLabel="'label'"
              name="updateCycle"
              type="text"
              :placeholder="$t('select update cycle')"
              :options="cycleOptions"
            />
          </template>
        </PrimeColumn>
        <PrimeColumn
          field="kpiUse"
          :header="$t('KPI Use')"
          body-class="text-center"
          header-class="text-center"
          :pt="{ columnTitle: 'font-normal w-full', headerCell: 'bg-white text-secondary-500' }"
        >
          <template #body="{ data }">
            <BaseIcon
              v-if="data.slNo <= 3"
              class="text-2xl text-secondary-500"
              :class="{ 'prime-check': data.kpiUse }"
            />
            <BaseIcon
              v-else
              class="cursor-pointer text-2xl text-secondary-500"
              :class="[data.published ? 'prime-eye' : 'prime-eye-slash']"
              v-tooltip.top="data.published ? t('Hide this KPI in business profile') : t('show this KPI in business profile')"
              @click="toggleUse(data, !data.published)"
            />
          </template>
        </PrimeColumn>
      </PrimeDataTable>
      <div class="mt-4 flex items-center justify-between">
        <BaseButton size="small" class="text-base" @click="addKpi">
          {{ $t('Add KPI') }}
          <BaseIcon class="prime-plus" />
        </BaseButton>

        <BaseButton type="submit" size="small" class="text-base" severity="secondary" @click="saveKpi">{{
          $t('global.buttons.save')
        }}</BaseButton>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { Kpi } from '~/ts/types/businessProfile.types'

const { KPICreate, KPIUpdate, updateProfile, getProfile } = useBusinessProfileStore()
const { kpis } = storeToRefs(useBusinessProfileStore())
const { t } = useI18n()
const { showWarning, showSuccess } = useMetruToast()

const isLoading = ref(false)

onMounted(async () => {
  isLoading.value = true
  try {
    if (kpis.value?.length === 0) {
      const newKpis: Promise<void>[] = []
      defaultKPI.value.forEach(kpi => {
        newKpis.push(KPICreate(kpi))
      })
      await Promise.all(newKpis)
    }
    await getProfile()
    tableData.value = kpis.value || []
  } finally {
    isLoading.value = false
  }
})

const cycleOptions = computed(() => [
  { label: t('annually'), value: 'annually' },
  { label: t('quaterly'), value: 'quaterly' },
  { label: t('monthly'), value: 'monthly' },
  { label: t('weekly'), value: 'weekly' },
])

// Every profile is seeded with these three KPIs, stored under these exact English names (typo
// included — it is what existing profiles hold). The names double as message keys in
// lang/<code>/businessProfile.json, so `kpiLabel` shows them in the viewer's language while the
// stored value stays canonical. Anything else in the column is the recruiter's own text.
const DEFAULT_KPI_NAMES = ['Number of Employees', 'Length of Employement', 'Turnover']
const kpiLabel = (name: string) => (DEFAULT_KPI_NAMES.includes(name) ? t(name) : name)

const defaultKPI = ref<Kpi[]>(
  DEFAULT_KPI_NAMES.map((kpiName, index) => ({
    kpiName,
    kpiValue: '0',
    slNo: index + 1,
    kpiCycle: '',
    kpiUse: true,
    published: true,
  })),
)

const tableData = ref<Kpi[]>([])

const toggleUse = (data: Kpi, value: boolean) => {
  data.kpiUse = value
  data.published = value
}

const addKpi = () => {
  tableData.value.push({
    kpiName: '',
    kpiValue: '0',
    slNo: tableData.value.length + 1,
    kpiCycle: '',
    kpiUse: false,
    published: false,
  })
}

const saveKpi = async () => {
  if (tableData.value.some(kpi => kpi.kpiName === '')) {
    showWarning({ title: t('Error'), message: t('Please provide KPI name') })
    return
  }
  const kpiToUpdate: Promise<void>[] = []
  const kpiToCreate: Promise<void>[] = []
  tableData.value.forEach(kpi => {
    if (kpi._id?.$oid) {
      const updatePayload = {
        ...kpi,
        kpiId: kpi._id.$oid,
      }
      if (kpi.slNo <= 3) {
        updatePayload.published = true
      }
      kpiToUpdate.push(KPIUpdate(updatePayload as any))
    } else kpiToCreate.push(KPICreate({ ...kpi }))
  })
  await Promise.all(kpiToUpdate)
  await Promise.all(kpiToCreate)
  await updateProfile({ published: false })
  await getProfile()
  showSuccess({
    title: t('KPI saved'),
    message: t("The KPI's were saved successfully!"),
  })
}
</script>
