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
    <!-- Free text rather than a picked field of activity: this is what the candidate evaluation is
         scored against, and it is handed to the evaluator verbatim as the job description. It is
         still stored in the jobcode's `aiFieldOfActivity` — the create/update endpoints only write
         the fields they know, so a new key would be dropped on save. -->
    <div v-if="isJCPro || route.query.precire === 'true'" class="md:col-span-2">
      <BaseTextarea
        v-model="aiAnalysisFieldOfActivity"
        name="aiFieldOfActivity"
        rows="3"
        required
        :label="$t('jobManagement.JC.aiCriteria')"
        :placeholder="$t('jobManagement.JC.aiCriteriaPlaceholder')"
      />
      <small class="mt-2 block text-surface-500">{{ $t('jobManagement.JC.aiCriteriaHint') }}</small>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
const { t } = useI18n()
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
      aiFieldOfActivity: yup.string().required(t('jobManagement.JC.aiCriteriaRequired')),
    }),
  ),
})

onMounted(() => {
  if (aiAnalysisFieldOfActivity.value) {
    setFieldValue('aiFieldOfActivity', aiAnalysisFieldOfActivity.value)
  }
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
