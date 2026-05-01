<template>
  <div>
    <div class="flex h-44 items-center justify-center rounded-lg border-2 border-surface-200">
      <div v-if="alreadySelected" class="relative flex h-full w-full flex-col items-center justify-center gap-2">
        <BaseIcon
          class="text-md absolute right-2 top-2 cursor-pointer text-red-500 prime-trash"
          @click="deleteBenefit(alreadySelected)"
        />
        <img :src="alreadySelected.copyFilePath" class="aspect-square w-14" :alt="alreadySelected.copyBenName" />
        <p class="text-center text-xl font-medium">{{ $t(alreadySelected.copyBenName) }}</p>
      </div>
      <BaseButton v-else class="h-full w-full" variant="text" @click="toggleModal">
        <BaseIcon class="text-3xl text-primary-500 ph-plus-bold" />
      </BaseButton>
      <BaseDialog v-model:visible="visible" :header="$t('All Benefits')" class="w-screen md:w-1/2" dismissableMask>
        <div class="mb-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          <div
            v-for="benefit in allBenefits"
            :key="benefit.benName"
            :class="[
              selectedBenefit?.benName === benefit.benName ? 'border-primary-500' : 'border-surface-200',
              isSelected(benefit.benName) ? 'pointer-events-none !cursor-auto opacity-50' : '',
            ]"
            class="col-span-1 flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 text-center"
            @click="selectBenefit(benefit)"
          >
            <img :src="benefit.benLink" class="aspect-square w-10" :alt="benefit.benName" />
            <p>{{ $t(benefit.benName) }}</p>
          </div>
        </div>
        <template #footer>
          <div class="p-4">
            <BaseButton class="w-full" severity="secondary" :disabled="!selectedBenefit" @click="saveBenefit()">{{
              $t('Save')
            }}</BaseButton>
          </div>
        </template>
      </BaseDialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { is } from '@vee-validate/rules'
import type {
  Benefit,
  CreateBenefitPayload,
  SelectedBenefit,
  UpdateBenefitPayload,
} from '~/ts/types/businessProfile.types'
const [visible, toggleModal] = useToggle()
const { getBenefits, createBenefit, updateProfile, getProfile, updateBenefit } = useBusinessProfileStore()
const { allBenefits, selectedBenefits } = storeToRefs(useBusinessProfileStore())

const props = defineProps<{
  benefitType: 'top' | 'standard'
  serialNumber: number
}>()

const selectedBenefit = ref<Benefit | null>(null)
const selectBenefit = (benefit: Benefit) => {
  selectedBenefit.value = benefit
}

const saveBenefit = async () => {
  if (selectedBenefit.value) {
    const benefitData: any = {
      ...(!slotUsed.value?._id
        ? {
            slNo: props.serialNumber,
            benefitType: props.benefitType,
          }
        : {}),
      copyBenName: selectedBenefit.value.benName,
      copyFilePath: selectedBenefit.value.benLink,
      published: true,
      ...(slotUsed.value?._id ? { benefitId: slotUsed.value._id.$oid } : {}),
    }
    if (slotUsed.value?._id) {
      await updateBenefit(benefitData)
    } else await createBenefit(benefitData)
    toggleModal(false)
    await updateProfile({ published: false })
    await getProfile()
  }
}

const isSelected = (benefitName: String) => {
  return selectedBenefits.value?.find(bene => bene.copyBenName == benefitName)
}

const deleteBenefit = async (benefit: SelectedBenefit) => {
  const id = benefit._id?.$oid
  if (!id) return
  const benefitData = {
    benefitId: id,
    copyFilePath: '',
    copyBenName: '',
    deleteFile: true,
    published: false,
  }
  await updateBenefit(benefitData)
  await updateProfile({ published: false })
  await getProfile()
}

const slotUsed = computed(() => {
  return selectedBenefits.value?.find(
    benefit => benefit.slNo === props.serialNumber && benefit.benefitType === props.benefitType,
  )
})

const alreadySelected = computed(() => {
  return selectedBenefits.value?.find(
    benefit =>
      benefit.slNo === props.serialNumber &&
      benefit.benefitType === props.benefitType &&
      benefit.copyBenName !== '' &&
      benefit.published,
  )
})

onMounted(async () => {
  if (allBenefits.value?.length === 0) await getBenefits()
})
</script>
