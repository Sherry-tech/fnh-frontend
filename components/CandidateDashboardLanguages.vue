<template>
  <div>
    <BaseSection :title="$t('candidate.dashboard.langauages.title')" border>
      <template v-if="isEditable" #icons>
        <BaseIcon v-if="!isEditing" class="cursor-pointer text-2xl prime-plus" @click="toggleEdit" />
        <BaseIcon v-if="isEditing" class="cursor-pointer text-2xl prime-times" @click="toggleEdit" />
      </template>

      <CandidateDashboardLanguageEdit
        v-for="lang in sortedLanguages"
        :key="lang._id.$oid"
        :lang="lang"
        :isEditing="isEditing"
      />

      <form
        v-if="isEditing"
        class="mt-6 grid grid-cols-12 items-end gap-4 border-t pt-4"
        @submit.prevent="addNewLanguage"
      >
        <BaseSelect
          name="language"
          :label="$t('candidate.dashboard.inputs.languageSelectLabel')"
          required
          :options="languageList"
          :placeholder="$t('candidate.dashboard.inputs.languageSelectLabel')"
          class="col-span-12 sm:col-span-5"
        />
        <BaseSelect
          name="languageExpertLevel"
          :label="$t('candidate.dashboard.inputs.languageExpertLabel')"
          required
          :options="languageExpertLevel"
          :placeholder="$t('candidate.dashboard.inputs.languageExpertLabel')"
          class="col-span-12 sm:col-span-5"
        />
        <BaseButton
          type="submit"
          class="col-span-2"
          :loading="loading"
          severity="secondary"
          :label="$t('global.buttons.add')"
        />
      </form>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { CandidateLang } from '~/ts/types/candidate.types'

const { addLanguage, getDetails, getDetailsById, candidateDetailsById } = useCandidateStore()
const { isRecruiter } = useAuthStore()
const route = useRoute('candidate-profile-id')
const { recruiterInfo } = storeToRefs(useRecruiterStore())
// const { candidateDetails } = storeToRefs(useCandidateStore())
const { languageList, languageExpertLevel } = useLanguageList()

const props = defineProps<{
  isEditable: boolean
  candidateLanguages?: CandidateLang[]
}>()

const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}

const sortedLanguages = computed(() => {
  return props?.candidateLanguages?.toSorted((a, b) => b.expertLevelScore - a.expertLevelScore)
})

const [loading, toggleLoading] = useToggle()

const { handleSubmit, resetForm } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      language: yup.object().shape({
        label: yup.string().required(),
        value: yup.string().required(),
      }),
      languageExpertLevel: yup.object().shape({
        label: yup.string().required(),
        value: yup.number().required(),
      }),
    }),
  ),
})

const addNewLanguage = handleSubmit(async values => {
  try {
    const payload: any = {
      languageName: values.language.value,
      expertLevel: values.languageExpertLevel.label,
      expertLevelScore: values.languageExpertLevel.value,
    }
    if (isRecruiter) payload.candidateEmail = candidateDetailsById?.userEmail
    toggleLoading(true)
    await addLanguage(payload)
    if (isRecruiter) await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
    else await getDetails({ disableLoader: true })
    resetForm()
    toggleLoading(false)
  } catch (e) {
    toggleLoading(false)
    console.error(e)
  }
})
</script>
