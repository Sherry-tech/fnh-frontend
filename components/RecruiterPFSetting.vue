<template>
  <div>
    <BaseSection :title="$t('recruiter.settings.PF')" stretchedIcons border>
      <template #icons>
        <div class="flex items-center">
          <BaseIcon class="prime cursor-pointer prime-info-circle" @click="showInfoDialog = true" />
        </div>
      </template>
      <div class="p-4">
        <Loading v-for="value in 5" v-if="isLoading" class="!h-8" />
        <div v-if="isPFEnabled">
          <div v-for="(doc, index) in pfList" :key="doc.pfId" class="flex items-center justify-between py-2">
            <div class="flex items-center">
              <span class="mr-2">{{ index + 1 }}.</span>
              <BaseInput v-if="doc.edit" v-model="doc.pfTitle" name="pfTitle" type="text" @keyup.enter="update(doc)" />
              <span v-else>{{ doc.pfTitle }}</span>
            </div>
            <div class="flex items-center space-x-2">
              <BaseIcon v-if="doc.edit" v-tooltip.top="'Save'" class="prime cursor-pointer prime-save" @click="update(doc)" />
              <BaseIcon v-else v-tooltip.top="'Edit'" class="prime cursor-pointer prime-pencil" @click="toggleEdit(doc)" />
              <BaseIcon v-tooltip.top="'Delete'" class="prime cursor-pointer prime-trash" @click="remove(doc)" />
              <BaseIcon v-tooltip.top="'Move up'" class="prime cursor-pointer prime-arrow-up" v-if="index !== 0" @click="moveUp(index)" />
              <BaseIcon
                v-tooltip.top="'Move down'"
                class="prime cursor-pointer prime-arrow-down"
                v-if="index !== pfList.length - 1"
                @click="moveDown(index)"
              />
            </div>
          </div>
          <div v-if="showAddInput" class="mt-4 flex items-center space-x-2">
            <BaseInput
              v-model="newDocTitle"
              name="newDocTitle"
              type="text"
              :placeholder="$t('recruiter.settings.progressflow.enterDesignator')"
              @keyup.enter="add"
            />
            <BaseIcon class="prime prime-save" @click="add" />
          </div>
          <div v-else class="mt-4">
            <BaseButton :label="$t('recruiter.settings.progressflow.addDocument')" @click="showAddInput = true" />
          </div>
          <span v-if="error" class="text-red-500">{{ error }}</span>
        </div>
        <div v-else>
          <h4>
            {{ $t('recruiter.settings.progressflow.uploadAreaInfoTitle') }}
          </h4>
          <p>
            {{ $t('recruiter.settings.progressflow.uploadAreaInfoDescription') }}
          </p>
          <p>
            {{ $t('recruiter.settings.progressflow.enableFeature')
            }}<a href="mailto:sales@find-hire.com">sales@find-hire.com</a>
          </p>
        </div>
      </div>
    </BaseSection>
    <BaseDialog
      v-model:visible="showInfoDialog"
      dismissableMask
      pt:header="hidden"
      :style="{ width: '50vw' }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
    >
      <div class="p-4 text-center">
        <BaseIcon class="prime text-6xl text-primary-500 prime-info-circle" />
        <h2 class="mt-4 text-2xl">
          {{ $t('recruiter.settings.progressflow.uploadAreaInfoTitle') }}
        </h2>
        <p class="mt-4 text-gray-500">
          {{ $t('recruiter.settings.progressflow.uploadAreaInfoDescription') }}
        </p>
      </div>
      <template #footer>
        <div class="flex-1 text-center">
          <BaseButton :label="$t('OK')" @click="showInfoDialog = false" />
        </div>
      </template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { usePFStore } from '~/stores/PFStore'
import type { PFlist } from '~/ts/types/progressflow.types'

type PFListItem = PFlist[0] & { edit?: boolean }

const { t } = useI18n()
const pfStore = usePFStore()
const { pfList: pfListFromStore } = storeToRefs(pfStore)
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const pfList = ref<PFListItem[]>([])
const newDocTitle = ref('')
const showAddInput = ref(false)
const error = ref('')
const showInfoDialog = ref(false)
const isLoading = ref(false)

watch(
  pfListFromStore,
  newVal => {
    pfList.value = newVal.map(doc => ({ ...doc, edit: false }))
  },
  { deep: true },
)

const isPFEnabled = computed(() => {
  return recruiterInfo.value?.corporateInfo.progressFlowEnabled
})

const getList = async () => {
  isLoading.value = true
  await pfStore.getPFList()
  isLoading.value = false
}

const add = async () => {
  if (newDocTitle.value.trim() === '') {
    error.value = t('recruiter.settings.progressflow.docNameRequired')
    return
  }
  if (pfList.value.some(doc => doc.pfTitle === newDocTitle.value)) {
    error.value = t('recruiter.settings.progressflow.docNameExists')
    return
  }
  await pfStore.createPF({
    pfTitle: newDocTitle.value,
  })
  await getList()
  newDocTitle.value = ''
  showAddInput.value = false
  error.value = ''
}

const remove = async (doc: PFListItem) => {
  await pfStore.updatePF({
    ...doc,
    isDelete: true,
  })
  await getList()
}

const update = async (doc: PFListItem) => {
  await pfStore.updatePF(doc)
  toggleEdit(doc)
  await getList()
}

const toggleEdit = (doc: PFListItem) => {
  doc.edit = !doc.edit
}

const moveUp = async (index: number) => {
  if (index === 0) return
  const doc1 = pfList.value[index]
  const doc2 = pfList.value[index - 1]
  await pfStore.reorderPF({
    pfId_1: doc1.pfId,
    pfSLNo_1: doc2.pfSLNo,
    pfId_2: doc2.pfId,
    pfSLNo_2: doc1.pfSLNo,
  })
  await getList()
}

const moveDown = async (index: number) => {
  if (index === pfList.value.length - 1) return
  const doc1 = pfList.value[index]
  const doc2 = pfList.value[index + 1]
  await pfStore.reorderPF({
    pfId_1: doc1.pfId,
    pfSLNo_1: doc2.pfSLNo,
    pfId_2: doc2.pfId,
    pfSLNo_2: doc1.pfSLNo,
  })
  await getList()
}

onMounted(async () => {
  await getList()
  pfList.value = pfListFromStore.value.map(doc => ({ ...doc, edit: false }))
})
</script>
