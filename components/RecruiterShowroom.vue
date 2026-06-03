<template>
  <ConfirmDialog />
  <Loading v-for="i in 3" v-if="loading" />
  <div v-else>
    <BaseSection :title="$t('showroom.title')" :border="false">
      <template #icons>
        <div class="flex cursor-pointer items-center gap-2" @click="navigateToShowroomCreate">
          <i class="pi pi-plus text-xl !font-bold text-primary-500" />
        </div>
      </template>
    </BaseSection>
    <BaseSection class="mt-4">
      <BaseTable
        :tableData="mappedSRList"
        :columns="columns"
        :emptyMessage="$t('showroom.noShowrooms')"
        :row-class="rowClass"
      >
        <template #options="{ data, index }">
          <div class="flex items-center justify-center gap-2">
            <BaseIcon v-tooltip.top="'Edit'" class="prime cursor-pointer prime-pencil" @click="navigateToSREdit(data)" />
            <BaseIcon v-tooltip.top="'Copy link'" class="prime cursor-pointer prime-copy" @click="copyShowroomURL(data)" />
            <i
              v-if="!data.requestedByClient"
              v-tooltip.top="'View'"
              class="pi pi-users cursor-pointer"
              @click="navigateToView(data)"
              style="font-size: 1rem"
            />
            <BaseIcon v-tooltip.top="'Delete'" class="prime cursor-pointer prime-trash" @click="deleteShowroom(data)" />
          </div>
        </template>
      </BaseTable>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useSRStore } from '~/stores/showroomStore'
import { useI18n } from 'vue-i18n'
import type { Showroom } from '~/ts/types/showroom.types'
import ConfirmDialog from 'primevue/confirmdialog'

const { getSR, deleteSR } = useSRStore()
const showroomStore = useSRStore()
const { SRList } = storeToRefs(showroomStore)
const { t } = useI18n()
const loading = ref(false)
const { confirm } = useConfirm()
const { showSuccess } = useMetruToast()

onMounted(async () => {
  loading.value = true
  await getSR()
  loading.value = false
})

const deleteShowroom = async (data: any) => {
  try {
    const confirmResponse = await confirm({
      title: 'Delete showroom?',
      message: 'Are you sure you want to delete this showroom?',
    })
    if (confirmResponse.rejected) return
    await deleteSR(data._id.$oid)
    showSuccess({ message: 'Showroom deleted successfully' })
  } catch (e) {
    console.error(e)
  }
}

const copyShowroomURL = async (data: any) => {
  const url = `${window.location.origin}/viewShowroom?id=${data._id.$oid}`
  await navigator.clipboard.writeText(url)
  showSuccess({ message: t('showroom.linkCopied') })
}

const mappedSRList = computed(() => {
  if (SRList.value.length) {
    return SRList.value.map((sr: Showroom) => ({
      ...sr,
      showroom_title: sr.showroomTitle,
      company_name: sr.targetCompanyName,
      customer_name: `${sr.targetFirstName} ${sr.targetLastName}`,
      creation_date: new Date(sr.createdDate?.$date).toLocaleDateString(),
      candidates_count: sr.candidateEmailList?.length || 0,
    }))
  }
  return []
})

const columns = computed(() => [
  { field: 'showroom_title', header: t('showroom.table.title'), sortable: true },
  { field: 'company_name', header: t('showroom.table.company'), sortable: true },
  { field: 'customer_name', header: t('showroom.table.customer'), sortable: true },
  { field: 'creation_date', header: t('showroom.table.creation'), sortable: true },
  { field: 'candidates_count', header: t('showroom.table.candidates'), sortable: true },
  { field: 'options', header: t('showroom.table.options'), template: true },
])

const rowClass = (data: any) => {
  if (!data.showroom_title) {
    return 'text-primary-500'
  }
}

const navigateToShowroomCreate = async () => {
  await navigateTo('/recruiter/showroomCreate')
}

const navigateToSREdit = async (data: any) => {
  showroomStore.selectedSR = data
  await navigateTo(`/recruiter/showroomCreate?id=${data._id.$oid}`)
}

const navigateToView = async (data: any) => {
  await navigateTo(`/viewShowroom?id=${data._id.$oid}`)
}
</script>
