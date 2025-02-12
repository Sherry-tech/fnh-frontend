<template>
  <div v-if="!loading">
    <CandidateCloseupHeader @handle-change="handleChange" />
    <BaseCard pt:body:class="p-6 block" pt:caption:class="hidden">
      <template #content>
        <div class="grid grid-cols-1 gap-6 md:grid-cols-12 md:grid-rows-1">
          <div class="row-span-1 row-start-2 md:col-span-9 md:row-span-full md:row-start-auto">
            <CandidateCloseupPdfUpload @handle-change="handleChange" @toggle-preview="toggleDialog" />
          </div>

          <div
            class="row-span-1 row-start-1 flex flex-col items-center md:col-span-3 md:row-span-full md:row-start-auto"
          >
            <CandidateCloseupVideoUpload @handle-change="handleChange" @toggle-preview="toggleDialog" />
          </div>
        </div>
        <CandidateCloseupPdfPreview :preview="isPreview" @close-dialog="toggleDialog" />
      </template>
    </BaseCard>
  </div>
  <CardLoading :count="2" v-else />
</template>

<script setup lang="ts">
import { useCloseupStore } from '~/stores/closeupStore'

const candidateStore = useCandidateStore()
const { candidateDetails } = storeToRefs(useCandidateStore())
const closeupStore = useCloseupStore()
const isPreview = ref<boolean>(false)
const loading = ref<boolean>(false)
const toggleDialog = () => {
  isPreview.value = !isPreview.value
}

onMounted(async () => {
  try {
    loading.value = true
    await candidateStore.getDetails()
    if (!candidateDetails.value) {
      loading.value = false
      return
    }
    await closeupStore.getWatchTime(candidateDetails.value.userEmail)
    await candidateStore.getDetailsByIdPrivate(candidateDetails.value?._id.$oid)
    loading.value = false
  } catch (e) {
    loading.value = false
    console.error(e)
  }
})

const handleChange = async () => {
  try {
    await candidateStore.getDetails()
    if (!candidateDetails.value) return
    await candidateStore.getDetailsByIdPrivate(candidateDetails.value._id.$oid!)
  } catch (e) {
    console.error(e)
  }
}
</script>
