import { AxiosError } from 'axios'
import { genAIRepository } from '~/repository/genAI'

export type GenAIInterviewQuestion = {
  sl_no: number
  question: string
}

export const useGenAIStore = defineStore(
  'genAIStore',
  () => {
    const genAIRepo = genAIRepository()
    const { showWarning } = useMetruToast()

    const normalizeQuestions = (questions: GenAIInterviewQuestion[]) =>
      questions.map((q, idx) => ({ ...q, sl_no: idx + 1 }))

    /** input/state */
    /** Booking the wizard was run for — its details must never be applied to another ad. */
    const bookingId = ref<string>('')
    const jobTitle = ref<string>('')
    const position = ref<string>('')
    const employmentType = ref<string>('')
    const location = ref<string>('')
    const graduation = ref<string>('')
    const fieldOfActivity = ref<string>('')
    const careerStage = ref<string>('')
    const industry = ref<string>('')

    /** results */
    const jobDescription = ref<string>('')
    const jobQuestions = ref<GenAIInterviewQuestion[]>([])

    /** request state */
    const isLoadingJobDescription = ref(false)
    const isLoadingJobQuestions = ref(false)

    const formatJobDescription = (data: Awaited<ReturnType<typeof genAIRepo.getJobDes>>['data']) => {
      const description = data.jobDescription?.trim()
      const responsibilities = data.responsibilities ?? []
      const requirements = data.requirements ?? []
      const sections: string[] = []

      if (description) sections.push(description)
      if (responsibilities.length) {
        sections.push(`Responsibilities:\n${responsibilities.map(item => `- ${item}`).join('\n')}`)
      }
      if (requirements.length) {
        sections.push(`Requirements:\n${requirements.map(item => `- ${item}`).join('\n')}`)
      }

      return sections.join('\n\n')
    }

    const getJobDescription = async () => {
      const job_title = jobTitle.value.trim()
      if (!job_title) return

      isLoadingJobDescription.value = true

      try {
        const res = await genAIRepo.getJobDes({
          job_title,
          position: position.value,
          employment_type: employmentType.value,
          location: location.value,
          graduation: graduation.value,
          field_of_activity: fieldOfActivity.value,
          career_stage: careerStage.value,
          industry: industry.value,
        })

        const des = formatJobDescription(res.data)
        jobDescription.value = des
        return jobDescription
      } catch (error) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
        throw error
      } finally {
        isLoadingJobDescription.value = false
      }
    }

    const getJobInterviewQuestions = async (description?: string) => {
      const job_description = (description ?? jobDescription.value).trim()
      if (!job_description) return

      isLoadingJobQuestions.value = true

      try {
        const res = await genAIRepo.getJobQuestions({ job_description })
        jobQuestions.value = normalizeQuestions(res.data.questions)
        return jobQuestions
      } catch (error) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
        throw error
      } finally {
        isLoadingJobQuestions.value = false
      }
    }

    const updateJobTitle = (title: string) => {
      jobTitle.value = title
    }

    const updateJobDescription = (description: string) => {
      jobDescription.value = description
    }

    const updateJobDetails = (details: {
      bookingId?: string
      jobTitle?: string
      position?: string
      employmentType?: string
      location?: string
      graduation?: string
      fieldOfActivity?: string
      careerStage?: string
      industry?: string
    }) => {
      if (details.bookingId !== undefined) bookingId.value = details.bookingId
      if (details.jobTitle !== undefined) jobTitle.value = details.jobTitle
      if (details.position !== undefined) position.value = details.position
      if (details.employmentType !== undefined) employmentType.value = details.employmentType
      if (details.location !== undefined) location.value = details.location
      if (details.graduation !== undefined) graduation.value = details.graduation
      if (details.fieldOfActivity !== undefined) fieldOfActivity.value = details.fieldOfActivity
      if (details.careerStage !== undefined) careerStage.value = details.careerStage
      if (details.industry !== undefined) industry.value = details.industry
    }

    const updateJobQuestion = (index: number, question: string) => {
      if (index < 0 || index >= jobQuestions.value.length) return
      jobQuestions.value[index] = { ...jobQuestions.value[index], question }
      jobQuestions.value = normalizeQuestions([...jobQuestions.value])
    }

    const addCustomJobQuestion = (question = '') => {
      jobQuestions.value = normalizeQuestions([
        ...jobQuestions.value,
        {
          sl_no: jobQuestions.value.length + 1,
          question,
        },
      ])
    }

    const deleteJobQuestion = (index: number) => {
      if (index < 0 || index >= jobQuestions.value.length) return
      const next = [...jobQuestions.value]
      next.splice(index, 1)
      jobQuestions.value = normalizeQuestions(next)
    }

    const moveJobQuestion = (from: number, to: number) => {
      if (from === to) return
      if (from < 0 || from >= jobQuestions.value.length) return
      if (to < 0 || to >= jobQuestions.value.length) return

      const next = [...jobQuestions.value]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      jobQuestions.value = normalizeQuestions(next)
    }

    const resetStore = () => {
      bookingId.value = ''
      jobTitle.value = ''
      position.value = ''
      employmentType.value = ''
      location.value = ''
      graduation.value = ''
      fieldOfActivity.value = ''
      careerStage.value = ''
      industry.value = ''
      jobDescription.value = ''
      jobQuestions.value = []
    }

    return {
      // state
      bookingId,
      jobTitle,
      position,
      employmentType,
      location,
      graduation,
      fieldOfActivity,
      careerStage,
      industry,
      jobDescription,
      jobQuestions,
      updateJobTitle,
      updateJobDescription,
      updateJobDetails,
      updateJobQuestion,
      addCustomJobQuestion,
      deleteJobQuestion,
      moveJobQuestion,
      isLoadingJobDescription,
      isLoadingJobQuestions,
      resetStore,
      // actions
      getJobDescription,
      getJobInterviewQuestions,
    }
  },
  { persist: true },
)
