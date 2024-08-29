<template>
  <div>
    <CandidateCloseupHeader @handle-change="handleChange" />
    <BaseCard pt:body:class="p-[15px] block" pt:caption:class="hidden">
      <template #content>
        <div class="grid grid-cols-1 grid-rows-2 gap-8 md:grid-cols-12 md:grid-rows-1">
          <div class="row-span-1 row-start-2 md:col-span-9 md:row-span-full md:row-start-auto">
            <CandidateCloseupPdfUpload @handle-change="handleChange" @toggle-preview="toggleDialog" />
          </div>

          <div
            class="row-span-1 row-start-1 flex flex-col items-center md:col-span-3 md:row-span-full md:row-start-auto"
          >
            <CandidateCloseupVideoUpload @handle-change="handleChange" @toggle-preview="toggleDialog" />
          </div>
        </div>
        <CandidateCloseupPdfPreview :preview="isPreview" @closeDialog="toggleDialog" />
      </template>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
const candidateStore = useCandidateStore()
const closeupStore = useCloseupStore()
const isPreview = ref<boolean>(false)

const toggleDialog = () => {
  console.log('toggle')
  isPreview.value = !isPreview.value
}

onMounted(async () => {
  try {
    const details = await candidateStore.getDetails()
    await closeupStore.getWatchTime(details!.userEmail!)
    await candidateStore.getDetailsByIdPrivate(details!._id.$oid!)
  } catch (e) {
    console.log('e: ', e)
  }
})

const handleChange = async () => {
  try {
    const details = await candidateStore.getDetails()
    await candidateStore.getDetailsByIdPrivate(details?._id.$oid!)
  } catch (e) {
    console.log('e: ', e)
  }
}
</script>
