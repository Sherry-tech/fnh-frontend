<template>
  <div v-auto-animate class="mb-4 grid grid-cols-12 items-center gap-4">
    <p class="col-span-12 font-semibold sm:col-span-1">{{ lang.languageName }}</p>

    <BaseProgressBar
      :value="lang.expertLevelScore"
      class="h-10"
      :class="[isEditing ? 'col-span-12 sm:col-span-7' : 'col-span-12 sm:col-span-11']"
    >
      <span class="flex items-center text-sm">
        {{ lang.expertLevel }}
        <BaseIcon v-if="lang.expertLevel.includes('Certified')" class="ml-2 ph-certificate" />
      </span>
    </BaseProgressBar>

    <div v-if="isEditing" class="col-span-12 grid grid-cols-12 items-center gap-4 sm:col-span-4">
      <BaseSelect
        name="languageExpertLevel"
        required
        :options="languageExpertLevel"
        :placeholder="$t('Select language level')"
        class="col-span-9"
      />
      <BaseIcon class="cursor-pointer text-red-500 prime-trash" @click="removeLanguage(lang._id.$oid)" />
      <BaseIcon class="cursor-pointer text-secondary-500 prime-save" @click="save" />
    </div>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'

import type { CandidateLang } from '~/ts/types/candidate.types'
const { deleteLanguage, updateLanguage, getDetails } = useCandidateStore()
const { languageExpertLevel } = useLanguageList()
const { t } = useI18n()
const { confirm } = useConfirm()

const props = defineProps<{
  lang: CandidateLang
  isEditing: boolean
}>()

const { handleSubmit, setValues } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      languageExpertLevel: yup.object().shape({
        label: yup.string().required('Please select language expert level'),
        value: yup.number().required('Please select language expert level'),
      }),
    }),
  ),
})

setValues({
  languageExpertLevel: {
    label: props.lang.expertLevel,
    value: props.lang.expertLevelScore,
  },
})

const save = handleSubmit(async values => {
  try {
    const confirmResponse = await confirm({
      title: t('Save Language?'),
      message: t('Are you sure you want to save changes?'),
    })
    if (confirmResponse.rejected) return
    
    await updateLanguage({
      id: props.lang._id.$oid,
      languageName: props.lang.languageName,
      expertLevel: values.languageExpertLevel.label,
      expertLevelScore: values.languageExpertLevel.value,
    })
    await getDetails({ disableLoader: true })
  } catch (e) {
    console.error(e)
  }
})

const removeLanguage = async (id: string) => {
  const confirmResponse = await confirm({
    title: t('Delete Language?'),
    message: t('Are you sure you want to delete this language?'),
  })
  if (confirmResponse.rejected) return

  await deleteLanguage(id)
  await getDetails({ disableLoader: true })
}
</script>
