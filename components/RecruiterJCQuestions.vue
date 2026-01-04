<template>
  <div class="flex flex-col gap-y-6">
    <div v-for="(question, index) in jobCodeQuestions" :key="question._id?.$oid">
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
    <div class="flex justify-end">
      <BaseButton theme="secondary" @click="addQuestion">
        <template #icon>
          <BaseIcon name="pi pi-plus" />
        </template>
        Add Question
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useJobcodeStore } from '~/stores/jobcodeStore'
import RecruiterJCQuestion from '~/components/RecruiterJCQuestion.vue'

const jobcodeStore = useJobcodeStore()
const { jobCodeQuestions } = storeToRefs(jobcodeStore)
const emit = defineEmits(['validateQuestions'])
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

const validateAll = async () => {
  console.log('JC QUESTIONS', jobCodeQuestions.value)
  let result = true
  for (const child of childRefs.value) {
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
  if (jobCodeQuestions.value.length === 0) {
    jobCodeQuestions.value.push({ ...defaultQuestion, question_text: '' })
  }
})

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
  console.log('from', from)
  console.log('to', to)
  const [movedQuestion] = jobCodeQuestions.value.splice(from, 1)
  jobCodeQuestions.value.splice(to, 0, movedQuestion)

  jobCodeQuestions.value = [...jobCodeQuestions.value]
}
</script>
