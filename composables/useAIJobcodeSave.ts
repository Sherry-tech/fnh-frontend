import type { Product } from '~/ts/types/jobManagement.types'

/**
 * Saves the AI wizard's current result (job title + generated questions) as a jobcode.
 *
 * The wizard persists on every step transition rather than only at the very end, because the
 * jobcode editor it hands off to writes to the backend on Preview/Save alone — so abandoning the
 * wizard used to discard the generated questions and re-trigger the whole "configure with AI"
 * flow on the next visit.
 */
export const useAIJobcodeSave = (getJobData: () => Product | null | undefined) => {
  const { saveAIGeneratedJobcode } = useJobcodeStore()
  const { jobTitle, jobQuestions } = storeToRefs(useGenAIStore())
  const isSaving = ref(false)

  /** Blank questions are dropped from the payload, so a set of them counts as nothing to save. */
  const hasQuestions = computed(() => Boolean(jobQuestions.value?.some(q => q.question?.trim())))

  const canSave = computed(() => {
    const data = getJobData()
    return Boolean(data?.bookingId && data?.companyId?.$oid)
  })

  /** Returns whether the jobcode actually reached the backend. Never throws. */
  const saveJobcode = async () => {
    const data = getJobData()
    if (!data?.bookingId || !data.companyId?.$oid || !hasQuestions.value) return false

    try {
      isSaving.value = true
      await saveAIGeneratedJobcode({
        bookingId: String(data.bookingId),
        companyId: String(data.companyId.$oid),
        jobcodeTitle: jobTitle.value,
        questions: jobQuestions.value,
      })
      return true
    } catch (e) {
      console.error(e)
      return false
    } finally {
      isSaving.value = false
    }
  }

  return { isSaving, canSave, hasQuestions, saveJobcode }
}
