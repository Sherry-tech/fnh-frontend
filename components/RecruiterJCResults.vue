<template>
  <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
    <BaseSelect
      id="merge-type"
      :defaultValue="mergeType"
      v-model="mergeType"
      name="merge-type"
      option-value="value"
      label="Merging Type"
      :options="mergeOptions"
      placeholder="Select merge type"
    />
    <BaseSelect
      id="transcription-language"
      :defaultValue="transcriptionLanguage"
      v-model="transcriptionLanguage"
      name="transcription-language"
      option-value="value"
      label="Transcription Language"
      :options="transcriptionOptions"
      placeholder="Select language"
    />
    <BaseSelect
      v-if="isJCPro || route.query.precire === 'true'"
      id="ai-field-of-activity"
      class="md:col-span-2"
      :defaultValue="aiAnalysisFieldOfActivity"
      v-model="aiAnalysisFieldOfActivity"
      name="aiFieldOfActivity"
      option-value="value"
      label="AI analysis field of activity"
      :options="fieldsOfActivity"
      placeholder="Select field of activity"
    />
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
const { fieldsOfActivity } = useFieldsOfActivity()
const { mergeType, transcriptionLanguage, aiAnalysisFieldOfActivity, isJCPro } = storeToRefs(useJobcodeStore())
const route = useRoute('recruiter-jobEdit')

const mergeOptions = [
  { value: 'no-merge', label: 'No Merging' },
  { value: 'merge-text', label: 'Merge Text Questions' },
  { value: 'merge-video', label: 'Merge Video Questions' },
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
  { value: 'de-DE', label: 'German' },
  { value: 'en-EN', label: 'US-English' },
  { value: 'off', label: 'No Transcription' },
]
</script>
