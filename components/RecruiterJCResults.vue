<template>
  <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
    <BaseSelect
      id="merge-type"
      :defaultValue="mergeType"
      v-model="mergeType"
      name="merge-type"
      option-value="value"
      :label="$t('jobManagement.JC.mergingType')"
      :options="mergeOptions"
      :placeholder="$t('jobManagement.JC.selectMergeType')"
    />
    <BaseSelect
      id="transcription-language"
      :defaultValue="transcriptionLanguage"
      v-model="transcriptionLanguage"
      name="transcription-language"
      option-value="value"
      :label="$t('jobManagement.JC.transcriptionLanguage')"
      :options="transcriptionOptions"
      :placeholder="$t('jobManagement.JC.selectLanguage')"
    />
    <BaseSelect
      v-if="isJCPro || route.query.precire === 'true'"
      id="ai-field-of-activity"
      class="md:col-span-2"
      :defaultValue="aiAnalysisFieldOfActivity"
      v-model="aiAnalysisFieldOfActivity"
      name="aiFieldOfActivity"
      option-value="value"
      :label="$t('jobManagement.JC.aiAnalysis')"
      :options="fieldsOfActivity.slice(0, fieldsOfActivity.length - 1)"
      :placeholder="$t('jobManagement.JC.selectField')"
    />
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
const { t } = useI18n()
const { fieldsOfActivity } = useFieldsOfActivity()
const { mergeType, transcriptionLanguage, aiAnalysisFieldOfActivity, isJCPro } = storeToRefs(useJobcodeStore())
const route = useRoute('recruiter-jobEdit')

const mergeOptions = [
  { value: 'no-merge', label: t('jobManagement.JC.noMerging') },
  { value: 'merge-text', label: t('jobManagement.JC.mergeText') },
  { value: 'merge-video', label: t('jobManagement.JC.mergeVideo') },
]

const emit = defineEmits(['validateField'])

const { validate, setFieldValue } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      aiFieldOfActivity: yup.string().required('field is required'),
    }),
  ),
})

onMounted(() => {
  if (aiAnalysisFieldOfActivity.value) {
    setFieldValue('aiFieldOfActivity', aiAnalysisFieldOfActivity.value)
  }
  console.log('isJCPro', aiAnalysisFieldOfActivity.value)
  if (isJCPro.value || route.query.precire === 'true') {
    emit('validateField', validate)
  } else emit('validateField', undefined)
})

const transcriptionOptions = [
  { value: 'de-DE', label: t('jobManagement.JC.german') },
  { value: 'en-EN', label: t('jobManagement.JC.english') },
  { value: 'off', label: t('jobManagement.JC.noTranscription') },
]
</script>
