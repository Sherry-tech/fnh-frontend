<template>
  <div class="flex flex-col gap-y-6">
    <div v-for="(question, index) in jobCodeQuestions" :key="question._id?.$oid || index">
      <RecruiterJCQuestion
        :questionObj="question"
        :ques-no="question.question_no"
        :index="index"
        :company-id="companyId"
        :booking-id="bookingId"
        :ref="
          (el: any) => {
            if (el) childRefs[index] = el
          }
        "
        :total-questions="jobCodeQuestions.length"
        @update="updateQuestion"
        @move="moveQuestion"
        @delete="deleteQuestion"
      />
    </div>
    <div class="flex justify-end gap-x-2">
      <BaseButton v-if="jobCodeQuestions.length < 10" theme="secondary" @click="addQuestion">
        <template #icon>
          <BaseIcon name="pi pi-plus" />
        </template>
        {{ t('jobManagement.JC.addQuestion') }}
      </BaseButton>
      <BaseButton severity="secondary" @click="emit('save')">
        {{ t('jobManagement.JC.save') }}
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useJobcodeStore } from '~/stores/jobcodeStore'
import RecruiterJCQuestion from '~/components/RecruiterJCQuestion.vue'

const { t } = useI18n()

const jobcodeStore = useJobcodeStore()
const genAIStore = useGenAIStore()
const { jobQuestions } = storeToRefs(genAIStore)
const { jobCodeQuestions } = storeToRefs(jobcodeStore)
// `save` is handled by RecruiterJobCode, which owns the full-jobcode validation the write needs.
const emit = defineEmits(['validateQuestions', 'save'])
const route = useRoute()
const companyId = computed(() => String(route.query.companyId || ''))
const bookingId = computed(() => String(route.query.bookingId || ''))
const childRefs = ref<any[]>([])
const defaultQuestion: any = {
  question_no: 1,
  question_text: '',
  questionViewTime: 30,
  questionAnswerTime: 90,
  numberOfRedo: 2,
  video_path: '',
  bookingId: bookingId.value,
  delete: false,
}

const applyGeneratedQuestions = (questions: { question: string }[]) => {
  // Reset child refs to avoid pointing to old components after list replacement
  childRefs.value = []
  jobCodeQuestions.value = questions.map((q, index) => ({
    ...defaultQuestion,
    question_no: index + 1,
    question_text: q.question,
  }))
}

const validateAll = async () => {
  let result = true
  const quesRefs = childRefs.value.slice(0, jobCodeQuestions.value.length)
  for (const child of quesRefs) {
    let res = await child.validate()
    if (!res.valid) {
      result = false
    }
    console.log('res', res)
  }
  return result
}

onMounted(() => {
  emit('validateQuestions', validateAll)
  if (jobCodeQuestions.value.length === 0 && (!jobQuestions.value || jobQuestions.value.length === 0)) {
    jobCodeQuestions.value.push({ ...defaultQuestion, question_text: '' })
    return
  }
  if (jobCodeQuestions.value.length === 0 && jobQuestions.value && jobQuestions.value.length > 0) {
    applyGeneratedQuestions(jobQuestions.value)
    return
  }
})

watch(
  jobCodeQuestions,
  newQues => {
    if (newQues.length === 0 && (!jobQuestions.value || jobQuestions.value.length === 0)) {
      jobCodeQuestions.value.push({ ...defaultQuestion, question_text: '' })
      return
    }
    if (newQues.length === 0 && jobQuestions.value && jobQuestions.value.length > 0) {
      applyGeneratedQuestions(jobQuestions.value)
      return
    }
  },
  { deep: true },
)

const addQuestion = () => {
  const nextQuesNum =
    jobCodeQuestions.value.reduce((acc, curr) => {
      return Math.max(acc, curr.question_no)
    }, 0) + 1
  const newQuestion = {
    ...defaultQuestion,
    question_text: '',
    question_no: nextQuesNum,
  }
  jobCodeQuestions.value.push(newQuestion)
}

const updateQuestion = (index: number, updatedQuestion: any) => {
  jobCodeQuestions.value[index] = { ...jobCodeQuestions.value[index], ...updatedQuestion }
}

const deleteQuestion = (index: number) => {
  const questions = jobCodeQuestions.value
  questions.splice(index, 1)
  jobCodeQuestions.value = questions
}

const moveQuestion = (from: number, to: number) => {
  const [movedQuestion] = jobCodeQuestions.value.splice(from, 1)
  jobCodeQuestions.value.splice(to, 0, movedQuestion)

  jobCodeQuestions.value = [...jobCodeQuestions.value]
}
</script>
