<template>
  <BaseSection title="Corporate Design" class="mt-6" border>
    <div class="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-[10rem_1fr]">
      <div class="h-40 w-40">
        <UploadImage
          key-name="companyLogo"
          :image="companyLogo"
          :delete="deleteCompanyLogo"
          :upload="updateCompanyLogo"
        />
      </div>
      <div>
        <div class="grid grid-cols-2 gap-4">
          <div v-for="(color, index) in colors" :key="index" class="flex items-center gap-2">
            <BaseColorPicker :defaultColor="color.color" disabled />
            <span class="text-gray-700">{{ color.label }}</span>
          </div>
        </div>
        <div class="mt-6 grid grid-cols-2 gap-4">
          <div>
            <h4 class="mb-2 font-semibold text-gray-700">Font URL</h4>
          </div>
          <div>
            <h4 class="mb-2 font-semibold text-gray-700">Font style</h4>
            <p class="text-gray-700">Lato</p>
          </div>
        </div>
      </div>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import BaseSection from '~/components/base/Section.vue'
import UploadImage from '~/components/UploadImage.vue'
import BaseColorPicker from '~/components/base/ColorPicker.vue'
import { useAuthStore } from '~/stores/authStore'
import { useRecruiterStore } from '~/stores/recruiterStore'

const authStore = useAuthStore()
const { companyInfo } = storeToRefs(authStore)

const recruiterStore = useRecruiterStore()
const { deleteCompanyLogo, updateCompanyLogo } = recruiterStore

const companyLogo = computed(() => companyInfo.value?.companyLogo || '')

const colors = computed(() => {
  const styles = companyInfo.value?.corporateIdentityStyleDetails[0]
  console.log('styles', styles)
  return [
    {
      label: 'Primary color 1',
      color: '#35a49b',
    },
    {
      label: 'Secondary color 1',
      color: styles?.secondaryColor1 || '#35a49d',
    },
    {
      label: 'Primary color 2',
      color: styles?.primaryColor2 || '#35a49b',
    },
    {
      label: 'Secondary color 2',
      color: styles?.secondaryColor2 || '#fabc60',
    },
  ]
})
</script>
