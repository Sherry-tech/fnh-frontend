<template>
  <div class="rounded-lg border p-4">
    <div class="mb-4 flex items-center justify-between">
      <h3 class="text-xl font-semibold">{{ $t('jobManagement.JC.question') }} {{ index! + 1 }}</h3>
      <div class="flex items-center gap-x-2">
        <BaseIcon
          v-if="index !== 0"
          class="prime cursor-pointer prime-arrow-up"
          @click="emit('move', index, index - 1)"
        />
        <BaseIcon
          v-if="index !== totalQuestions - 1"
          class="prime cursor-pointer prime-arrow-down"
          @click="emit('move', index, index + 1)"
        />
        <BaseIcon class="prime cursor-pointer prime-trash" @click="handleDelete" />
      </div>
    </div>
    <div class="flex flex-col gap-y-6">
      <BaseTextarea
        v-model="questionData.question"
        name="question"
        :placeholder="$t('jobManagement.JC.enterQuestion')"
      />
      <div>
        <div class="flex items-center justify-between">
          <label for="display-time" class="text-sm">{{ $t('jobManagement.JC.displayTime') }}</label>
          <span class="text-sm">{{ formatTime(questionData.displayTime) }}</span>
        </div>
        <BaseSlider
          :disabled="!!questionData.videoUrl"
          id="display-time"
          v-model="questionData.displayTime"
          :min="10"
          :max="120"
          class="mt-2"
        />
      </div>
      <div>
        <div class="flex items-center justify-between">
          <label for="record-time" class="text-sm">{{ $t('jobManagement.JC.recordTime') }}</label>
          <span class="text-sm">{{ formatTime(questionData.recordTime) }}</span>
        </div>
        <BaseSlider id="record-time" v-model="questionData.recordTime" :min="10" :max="180" :step="10" class="mt-2" />
      </div>
      <BaseSelect
        :defaultValue="questionObj.numberOfRedo"
        v-model="questionData.tries"
        name="tries-per-question"
        option-value="value"
        :options="triesOptions"
        :placeholder="$t('jobManagement.JC.selectTries')"
        @change="handleChange"
      />
      <RecruiterJCVideoUpload
        :company-id="companyId"
        :booking-id="bookingId"
        :ques-no="quesNo"
        :index="index"
        :url="questionData.videoUrl"
        @uploaded="updateUrl"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { SelectChangeEvent } from 'primevue/select'
import { reactive, watch } from 'vue'
import type { InterviewQuestion } from '~/ts/types/jobcode.types'

const { t } = useI18n()

const { validate, setFieldValue } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      question: yup.string().trim().required('Question is required'),
    }),
  ),
})

defineExpose({
  validate,
})

const props = defineProps<{
  companyId: string
  bookingId: string
  questionObj: InterviewQuestion
  quesNo: number
  index: number
  totalQuestions: number
}>()

const { deleteJCQuestion, removeQuestionVideo } = useJobcodeStore()

const emit = defineEmits<{
  update: [questionIndex: number, questionData: Partial<InterviewQuestion>]
  move: [from: number, to: number]
  delete: [index: number]
}>()

onMounted(() => {
  if (props.questionObj.question_text) setFieldValue('question', props.questionObj.question_text)
})

const handleDelete = async () => {
  try {
    if (props.questionObj.video_path && props.questionObj.video_path.includes('cloudfront.net')) {
      await removeQuestionVideo({
        bookingId: props.bookingId,
        companyId: props.companyId,
        quesNo: props.quesNo,
      })
    }
    if (props.questionObj._id?.$oid) {
      await deleteJCQuestion({
        companyId: props.companyId,
        bookingId: props.bookingId,
        quesId: props.questionObj._id?.$oid,
        quesNo: props.quesNo,
      })
    }
    emit('delete', props.index)
  } catch (e) {
    console.error(e)
  }
}

const questionData = reactive({
  question: props.questionObj.question_text,
  videoUrl: props.questionObj.video_path,
  displayTime: props.questionObj.questionViewTime || 10,
  recordTime: props.questionObj.questionAnswerTime || 90,
  // store as string to match BaseSelect's internal useField<string>
  tries: props.questionObj.numberOfRedo ?? 2,
})

// Sync with prop changes
watch(
  () => props.questionObj,
  newVal => {
    questionData.question = newVal.question_text
    questionData.videoUrl = newVal.video_path
    questionData.displayTime = newVal.questionViewTime || 10
    questionData.recordTime = newVal.questionAnswerTime || 90
    questionData.tries = newVal.numberOfRedo ?? 2
  },
  { deep: true },
)

watch(
  questionData,
  newData => {
    emit('update', props.index, {
      question_text: newData.question,
      questionViewTime: newData.displayTime,
      questionAnswerTime: newData.recordTime,
      video_path: newData.videoUrl,
      numberOfRedo: Number(newData.tries),
    })
  },
  { deep: true },
)

const updateUrl = async (url: string, duration?: number) => {
  questionData.videoUrl = url
  questionData.displayTime = duration || 10
}

const handleChange = (e: SelectChangeEvent) => {
  console.log('val', e.value)
}

const triesOptions = [
  { value: 1, label: t('jobManagement.JC.oneTry') },
  { value: 2, label: t('jobManagement.JC.twoTries') },
  { value: 3, label: t('jobManagement.JC.threeTries') },
  { value: -1, label: t('jobManagement.JC.endlessTries') },
]

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}
</script>
