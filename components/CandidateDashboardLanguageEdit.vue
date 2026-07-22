<template>
  <div v-auto-animate class="mb-4 grid grid-cols-12 items-center gap-4">
    <p class="col-span-12 font-semibold sm:col-span-1">{{ $t(lang.languageName) }}</p>

    <BaseProgressBar
      :value="lang.expertLevelScore"
      class="h-10"
      :class="[isEditing ? 'col-span-12 sm:col-span-7' : 'col-span-12 sm:col-span-11']"
    >
      <span class="flex items-center text-sm">
        {{ $t(lang.expertLevel) }}
        <BaseIcon v-if="lang.expertLevel.includes('Certified')" class="ml-2 ph-certificate" />
      </span>
    </BaseProgressBar>

    <div v-if="isEditing" class="col-span-12 grid grid-cols-12 items-center gap-4 sm:col-span-4">
      <BaseSelect
        :key="`${editLang}`"
        name="languageExpertLevel"
        required
        :options="languageExpertLevel"
        :placeholder="$t('candidate.dashboard.inputs.languageExpertLabel')"
        class="col-span-9"
        :disabled="!editLang"
      />

      <template v-if="editLang">
        <BaseIcon class="cursor-pointer text-red-500 prime-trash" @click="removeLanguage(lang._id.$oid)" />
        <BaseIcon class="cursor-pointer text-secondary-500 prime-save" @click="save" />
        <BaseIcon class="cursor-pointer text-secondary-500 prime-times" @click="editLang = false" />
      </template>
      <BaseIcon v-else class="cursor-pointer text-secondary-500 prime-pencil" @click="editLang = true" />
    </div>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'

import type { AddLanguagePayload, CandidateLang } from '~/ts/types/candidate.types'
import type { SelectValue } from '~/ts/types/general.types'
const { deleteLanguage, updateLanguage, getDetails, getDetailsById } = useCandidateStore()
// storeToRefs is required here: destructuring these off the store snapshots their
// value at setup time (candidateDetailsById is still undefined then), which drops
// candidateEmail from the payload and makes the API reject recruiter edits with 403.
const { candidateDetailsById } = storeToRefs(useCandidateStore())
const { languageExpertLevel } = useLanguageList()
const { t } = useI18n()
const editLang = ref<boolean>(false)
const { confirm } = useConfirm()
const { isRecruiter } = storeToRefs(useAuthStore())
const route = useRoute('candidate-profile-id')
const { recruiterInfo } = storeToRefs(useRecruiterStore())

const props = defineProps<{
  lang: CandidateLang
  isEditing: boolean
}>()

const { handleSubmit, setValues } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      languageExpertLevel: yup.object().shape({
        label: yup.string().required(),
        value: yup.number().required(),
      }),
    }),
  ),
})

setValues({
  languageExpertLevel: languageExpertLevel.value.find(
    (item: SelectValue) => item.value === props.lang.expertLevelScore,
  ),
})

const save = handleSubmit(async values => {
  try {
    const confirmResponse = await confirm({
      title: t('candidate.dashboard.langauages.confirmLangSaveTitle'),
      message: t('candidate.dashboard.langauages.confirmLangSaveMsg'),
    })
    if (confirmResponse.rejected) return
    const payload: AddLanguagePayload = {
      id: props.lang._id.$oid,
      languageName: props.lang.languageName,
      expertLevel: values.languageExpertLevel.label,
      expertLevelScore: values.languageExpertLevel.value,
    }
    if (isRecruiter.value) payload.candidateEmail = candidateDetailsById.value?.userEmail
    await updateLanguage(payload)
    if (isRecruiter.value) await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
    else await getDetails({ disableLoader: true })
    editLang.value = false
  } catch (e) {
    console.error(e)
  }
})

const removeLanguage = async (id: string) => {
  const confirmResponse = await confirm({
    title: t('candidate.dashboard.langauages.confirmLangDeleteTitle'),
    message: t('candidate.dashboard.langauages.confirmLangDeleteMsg'),
  })
  if (confirmResponse.rejected) return
  const payload: { id: string; candidateEmail?: string } = {
    id: id,
  }
  if (isRecruiter.value) payload.candidateEmail = candidateDetailsById.value?.userEmail
  await deleteLanguage(payload)
  if (isRecruiter.value) await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
  else await getDetails({ disableLoader: true })
}
</script>
