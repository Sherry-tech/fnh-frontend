<template>
  <section class="w-full">
    <header class="mb-10">
      <h2 class="text-3xl font-bold text-surface-900">Review &amp; Customize Questions</h2>
      <p class="mt-2 text-xl text-surface-500">Edit, regenerate, or add more questions as needed</p>
    </header>

    <!-- Job info card -->
    <div class="rounded-3xl border-2 border-[#c7d2fe] bg-[#eef2ff] p-8">
      <div class="space-y-6">
        <div>
          <p class="text-lg font-bold tracking-wide text-[#3b5bcc]">JOB TITLE</p>
          <p class="mt-2 text-base">{{ jobTitle || '-' }}</p>
        </div>

        <div>
          <p class="text-lg font-bold tracking-wide text-[#3b5bcc]">DESCRIPTION PREVIEW</p>
          <p class="mt-2 text-base leading-relaxed">
            {{ descriptionPreview || '-' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Questions -->
    <div class="mt-10 flex flex-col gap-y-8">
      <div v-for="(q, index) in jobQuestions" :key="q.sl_no" class="rounded-3xl border border-surface-200 bg-white p-6">
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-2">
            <div class="rounded-xl bg-secondary-600 px-2 py-2 font-bold text-white">Q{{ q.sl_no }}</div>
            <h3 class="font-bold text-secondary-700">Question {{ q.sl_no }}</h3>
          </div>

          <div class="flex items-center gap-3">
            <BaseIcon
              v-if="index !== jobQuestions.length - 1"
              @click="moveQuestion(index, index + 1)"
              class="cursor-pointer ph-caret-down"
            />

            <BaseIcon v-if="index !== 0" @click="moveQuestion(index, index - 1)" class="cursor-pointer ph-caret-up" />

            <BaseIcon @click="deleteQuestion(index)" class="prime cursor-pointer prime-trash" />
          </div>
        </div>

        <div class="mt-6">
          <PrimeTextarea
            :model-value="q.question"
            class="w-full rounded-2xl border border-surface-200 p-4 text-lg shadow-none"
            rows="4"
            autoResize
            :invalid="showBlankErrors && isBlankQuestion(q)"
            @update:model-value="val => updateQuestion(index, val)"
          />
        </div>
      </div>

      <div v-if="canAddCustomQuestion" class="flex justify-end">
        <BaseButton severity="secondary" class="font-semibold" @click="addCustomQuestion">
          <span class="flex items-center gap-2">
            <BaseIcon class="prime prime-plus" />
            Add custom question
          </span>
        </BaseButton>
      </div>
    </div>
    <div class="mt-5 flex items-center justify-between">
      <BaseButton class="border-gray-300 bg-white font-semibold text-gray-600" @click="$emit('prev')">
        <BaseIcon class="ph-caret-left" />
        Back
      </BaseButton>
      <BaseButton class="font-semibold" severity="secondary" :loading="isSaving" @click="saveAndContinue">
        Continue
      </BaseButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import type { Product } from '~/ts/types/jobManagement.types'

const props = defineProps<{
  jobData?: Product | null
}>()

const genAIStore = useGenAIStore()
const { jobTitle, jobDescription, jobQuestions, isLoadingJobQuestions } = storeToRefs(genAIStore)
const { isSaving, canSave, hasQuestions, saveJobcode } = useAIJobcodeSave(() => props.jobData)
const { showError } = useMetruToast()

const truncate = (text: string, max = 240) => {
  const s = (text ?? '').trim()
  if (!s) return ''
  return s.length > max ? `${s.slice(0, max)}...` : s
}

const emit = defineEmits<{
  prev: []
  navigate: []
  saved: []
}>()

const MAX_QUESTIONS = 10

const descriptionPreview = computed(() => truncate(jobDescription.value, 240))

const canAddCustomQuestion = computed(() => (jobQuestions.value?.length ?? 0) < MAX_QUESTIONS)

const isBlankQuestion = (q: { question: string }) => !q.question?.trim()

const blankQuestionNumbers = computed(() => (jobQuestions.value ?? []).filter(isBlankQuestion).map(q => q.sl_no))

/** Highlight empty questions only after the recruiter has tried to continue with them. */
const showBlankErrors = ref(false)

const updateQuestion = (index: number, val: string) => {
  genAIStore.updateJobQuestion(index, val)
}

const moveQuestion = (from: number, to: number) => {
  genAIStore.moveJobQuestion(from, to)
}

const deleteQuestion = (index: number) => {
  genAIStore.deleteJobQuestion(index)
}

const addCustomQuestion = () => {
  if (!canAddCustomQuestion.value) return
  genAIStore.addCustomJobQuestion('')
}

/**
 * Step 2 already saved these questions, so this re-save is what carries over any edits, reorders
 * or deletions made here before the jobcode editor takes over.
 */
const saveAndContinue = async () => {
  // `hasQuestions` passes as long as one question has text, and the save silently drops blank ones,
  // so an empty custom question would otherwise vanish instead of being flagged.
  if (blankQuestionNumbers.value.length) {
    showBlankErrors.value = true
    showError({
      message: `Please fill in or remove the empty question(s): ${blankQuestionNumbers.value.map(n => `Q${n}`).join(', ')}`,
    })
    return
  }

  if (!canSave.value) {
    emit('navigate')
    return
  }

  if (!hasQuestions.value) {
    showError({ message: 'Please add at least one question to continue' })
    return
  }

  // Stay put on failure so the recruiter can retry rather than land on a stale editor.
  if (!(await saveJobcode())) return

  emit('saved')
  emit('navigate')
}

const regenerateQuestions = async () => {
  try {
    await genAIStore.getJobInterviewQuestions()
  } catch (e) {
    console.error(e)
  }
}
</script>
