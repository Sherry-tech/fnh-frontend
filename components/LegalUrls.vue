<template>
  <BaseSection :title="$t('recruiter.settings.companyInfo.legalUrls')" class="mt-6" border>
    <template v-if="isCI" #icons>
      <BaseIcon class="prime cursor-pointer prime-pencil" @click="isEditing = !isEditing" />
    </template>
    <div v-if="isEditing" class="grid grid-cols-1 gap-x-8 gap-y-10">
      <div>
        <h3 class="mb-6 text-2xl font-medium text-gray-700">{{ $t('recruiter.settings.companyInfo.candidates') }}</h3>
        <ul class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-6">
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.website') }}</span>
            <BaseInput v-model="form.companyWebsite" name="companyWebsite" type="text" />
          </li>
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.termsAndConditions') }}</span>
            <BaseInput v-model="form.companyTermsCondition" name="companyTermsCondition" type="text" />
          </li>
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.privacy') }}</span>
            <BaseInput v-model="form.companyPrivacy" name="companyPrivacy" type="text" />
          </li>
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.imprint') }}</span>
            <BaseInput v-model="form.companyImprints" name="companyImprints" type="text" />
          </li>
        </ul>
      </div>

      <div>
        <h3 class="mb-6 text-2xl font-medium text-gray-700">{{ $t('recruiter.settings.companyInfo.showroom') }}</h3>
        <ul class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-6">
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.termsAndConditions') }}</span>
            <BaseInput v-model="form.showRoomBusinessTerms" name="showRoomBusinessTerms" type="text" />
          </li>
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.privacy') }}</span>
            <BaseInput v-model="form.showRoomPrivacyTerms" name="showRoomPrivacyTerms" type="text" />
          </li>
        </ul>
      </div>
      <div class="flex justify-end gap-4">
        <BaseButton theme="secondary" @click="onCancel"> {{ $t('recruiter.settings.companyInfo.cancel') }} </BaseButton>
        <BaseButton @click="onSave"> {{ $t('recruiter.settings.companyInfo.save') }} </BaseButton>
      </div>
    </div>
    <div v-else class="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2">
      <!-- Candidates column -->
      <div>
        <h3 class="mb-6 text-2xl font-medium text-gray-700">{{ $t('recruiter.settings.companyInfo.candidates') }}</h3>
        <ul class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-6">
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.website') }}</span>
            <a
              class="break-words text-gray-900 underline"
              :href="form.companyWebsite"
              target="_blank"
              rel="noopener noreferrer"
              >{{ form.companyWebsite }}</a
            >
          </li>
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.termsAndConditions') }}</span>
            <a
              class="break-words text-gray-900 underline"
              :href="form.companyTermsCondition"
              target="_blank"
              rel="noopener noreferrer"
              >{{ form.companyTermsCondition }}</a
            >
          </li>
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.privacy') }}</span>
            <a
              class="break-words text-gray-900 underline"
              :href="form.companyPrivacy"
              target="_blank"
              rel="noopener noreferrer"
              >{{ form.companyPrivacy }}</a
            >
          </li>
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.imprint') }}</span>
            <a
              class="break-words text-gray-900 underline"
              :href="form.companyImprints"
              target="_blank"
              rel="noopener noreferrer"
              >{{ form.companyImprints }}</a
            >
          </li>
        </ul>
      </div>

      <!-- Showroom column -->
      <div>
        <h3 class="mb-6 text-2xl font-medium text-gray-700">{{ $t('recruiter.settings.companyInfo.showroom') }}</h3>
        <ul class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-6">
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.termsAndConditions') }}</span>
            <a
              class="break-words text-gray-900 underline"
              :href="form.showRoomBusinessTerms"
              target="_blank"
              rel="noopener noreferrer"
              >{{ form.showRoomBusinessTerms }}</a
            >
          </li>
          <li class="contents">
            <span class="text-gray-700">{{ $t('recruiter.settings.companyInfo.privacy') }}</span>
            <a
              class="break-words text-gray-900 underline"
              :href="form.showRoomPrivacyTerms"
              target="_blank"
              rel="noopener noreferrer"
              >{{ form.showRoomPrivacyTerms }}</a
            >
          </li>
        </ul>
      </div>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import BaseSection from '~/components/base/Section.vue'
import BaseInput from '~/components/base/Input.vue'
import BaseButton from '~/components/base/Button.vue'
import BaseIcon from '~/components/base/Icon.vue'
import { useAuthStore } from '~/stores/authStore'
import { useRecruiterStore } from '~/stores/recruiterStore'

const authStore = useAuthStore()
const { companyInfo } = storeToRefs(authStore)
const recruiterStore = useRecruiterStore()
const { isCI } = storeToRefs(recruiterStore)
const { updateCompanyInfo } = recruiterStore

const isEditing = ref(false)

const form = ref({
  companyImprints: 'https://find-hire.com/imprint',
  companyTermsCondition: 'https://find-hire.com/terms-and-conditions',
  companyWebsite: 'https://find-hire.com',
  showRoomBusinessTerms: 'https://find-hire.com/terms-and-conditions',
  showRoomPrivacyTerms: 'https://find-hire.com/privacy-policy',
  companyPrivacy: 'https://find-hire.com/privacy-policy',
})

watch(
  companyInfo,
  newVal => {
    if (newVal) {
      form.value.companyImprints = newVal.companyImprints || form.value.companyImprints
      form.value.companyTermsCondition = newVal.companyTermsCondition || form.value.companyTermsCondition
      form.value.companyWebsite = newVal.companyWebsite || form.value.companyWebsite
      form.value.showRoomBusinessTerms = newVal.showRoomBusinessTerms || form.value.showRoomBusinessTerms
      form.value.showRoomPrivacyTerms = newVal.showRoomPrivacyTerms || form.value.showRoomPrivacyTerms
      form.value.companyPrivacy = newVal.companyPrivacy || form.value.companyPrivacy
    }
  },
  { immediate: true, deep: true },
)

const onSave = async () => {
  await updateCompanyInfo(form.value)
  isEditing.value = false
}

const onCancel = () => {
  isEditing.value = false
}
</script>
