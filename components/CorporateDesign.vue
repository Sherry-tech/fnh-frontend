<template>
  <BaseSection :title="$t('recruiter.settings.companyInfo.corporateDesign')" class="mt-6" border>
    <template v-if="isCI" #icons>
      <BaseIcon class="prime cursor-pointer prime-pencil" @click="isEditing = !isEditing" />
    </template>
    <div class="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-[10rem_1fr]">
      <!-- Left Column: Logo -->
      <div class="h-40 w-40">
        <UploadImage
          key-name="companyLogo"
          :image="companyLogo"
          :delete="deleteCompanyLogo"
          :upload="updateCompanyLogo"
        />
      </div>

      <!-- Right Column: Colors -->
      <div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <h4 class="mb-2 font-semibold text-gray-700">{{ $t('recruiter.settings.companyInfo.primaryColor1') }}</h4>
            <BaseColorPicker v-model="form.primaryColor1" :default-color="form.primaryColor1" :disabled="!isEditing" />
          </div>
          <div>
            <h4 class="mb-2 font-semibold text-gray-700">{{ $t('recruiter.settings.companyInfo.secondaryColor1') }}</h4>
            <BaseColorPicker
              v-model="form.secondaryColor1"
              :default-color="form.secondaryColor1"
              :disabled="!isEditing"
            />
          </div>
          <div>
            <h4 class="mb-2 font-semibold text-gray-700">{{ $t('recruiter.settings.companyInfo.primaryColor2') }}</h4>
            <BaseColorPicker v-model="form.primaryColor2" :default-color="form.primaryColor2" :disabled="!isEditing" />
          </div>
          <div>
            <h4 class="mb-2 font-semibold text-gray-700">{{ $t('recruiter.settings.companyInfo.secondaryColor2') }}</h4>
            <BaseColorPicker
              v-model="form.secondaryColor2"
              :default-color="form.secondaryColor2"
              :disabled="!isEditing"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Font Inputs -->
    <div class="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2">
      <div>
        <h4 class="mb-2 font-semibold text-gray-700">{{ $t('recruiter.settings.companyInfo.fontUrl') }}</h4>
        <BaseInput v-if="isEditing" v-model="form.fontUrl" name="fontUrl" type="text" />
        <a
          v-else
          class="break-words text-gray-900 underline"
          :href="form.fontUrl"
          target="_blank"
          rel="noopener noreferrer"
          >{{ form.fontUrl }}</a
        >
      </div>
      <div>
        <h4 class="mb-2 font-semibold text-gray-700">{{ $t('recruiter.settings.companyInfo.fontStyle') }}</h4>
        <BaseInput v-if="isEditing" v-model="form.fontStyle" name="fontStyle" type="text" />
        <p v-else class="text-gray-700">{{ form.fontStyle }}</p>
      </div>
    </div>

    <!-- Buttons -->
    <div v-if="isEditing" class="mt-10 flex justify-end gap-4">
      <BaseButton @click="onCancel"> {{ $t('recruiter.settings.companyInfo.cancel') }} </BaseButton>
      <BaseButton @click="onSave"> {{ $t('recruiter.settings.companyInfo.save') }} </BaseButton>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import BaseSection from '~/components/base/Section.vue'
import UploadImage from '~/components/UploadImage.vue'
import BaseColorPicker from '~/components/base/ColorPicker.vue'
import BaseIcon from '~/components/base/Icon.vue'
import BaseButton from '~/components/base/Button.vue'
import BaseInput from '~/components/base/Input.vue'
import { useAuthStore } from '~/stores/authStore'
import { useRecruiterStore } from '~/stores/recruiterStore'

const isEditing = ref(false)

const authStore = useAuthStore()
const { companyInfo } = storeToRefs(authStore)
const recruiterStore = useRecruiterStore()
const { isCI } = storeToRefs(recruiterStore)
const { deleteCompanyLogo, updateCompanyLogo, updateCompanyInfo } = recruiterStore

const companyLogo = computed(() => companyInfo.value?.companyLogo || '')

const form = ref({
  primaryColor1: '#35a49b',
  secondaryColor1: '#35a49d',
  primaryColor2: '#35a49b',
  secondaryColor2: '#fabc60',
  fontUrl: '',
  fontStyle: 'Lato',
})

watch(
  companyInfo,
  newVal => {
    if (newVal?.corporateIdentityStyleDetails?.[0]) {
      const styles = newVal.corporateIdentityStyleDetails[0]
      form.value.primaryColor1 = styles.primaryColor1 || form.value.primaryColor1
      form.value.secondaryColor1 = styles.secondaryColor1 || form.value.secondaryColor1
      form.value.primaryColor2 = styles.primaryColor2 || form.value.primaryColor2
      form.value.secondaryColor2 = styles.secondaryColor2 || form.value.secondaryColor2
      form.value.fontUrl = styles.fontUrl || ''
      form.value.fontStyle = styles.fontStyle || 'Lato'
    }
  },
  { immediate: true, deep: true },
)

const onSave = async () => {
  const corporateIdentityStyleDetails = [
    {
      primaryColor1: form.value.primaryColor1.startsWith('#')
        ? form.value.primaryColor1
        : `#${form.value.primaryColor1}`,
      secondaryColor1: form.value.secondaryColor1.startsWith('#')
        ? form.value.secondaryColor1
        : `#${form.value.secondaryColor1}`,
      primaryColor2: form.value.primaryColor2.startsWith('#')
        ? form.value.primaryColor2
        : `#${form.value.primaryColor2}`,
      secondaryColor2: form.value.secondaryColor2.startsWith('#')
        ? form.value.secondaryColor2
        : `#${form.value.secondaryColor2}`,
      fontUrl: form.value.fontUrl,
      fontStyle: form.value.fontStyle,
    },
  ]
  await updateCompanyInfo({ corporateIdentityStyleDetails })
  isEditing.value = false
}

const onCancel = () => {
  // Reset form to original values from store
  if (companyInfo.value?.corporateIdentityStyleDetails?.[0]) {
    const styles = companyInfo.value.corporateIdentityStyleDetails[0]
    form.value.primaryColor1 = styles.primaryColor1 || '#35a49b'
    form.value.secondaryColor1 = styles.secondaryColor1 || '#35a49d'
    form.value.primaryColor2 = styles.primaryColor2 || '#35a49b'
    form.value.secondaryColor2 = styles.secondaryColor2 || '#fabc60'
    form.value.fontUrl = styles.fontUrl || ''
    form.value.fontStyle = styles.fontStyle || 'Lato'
  }
  isEditing.value = false
}
</script>
