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
    const jobTitle = ref<string>('')
    const experience = ref<string>('')
    const qualification = ref<string>('')
    const employmentType = ref<string>('')
    const skills = ref<string[]>([])

    /** results */
    const jobDescription = ref<string>('')
    const jobQuestions = ref<GenAIInterviewQuestion[]>([])

    /** request state */
    const isLoadingJobDescription = ref(false)
    const isLoadingJobQuestions = ref(false)

    const formatJobDescription = (data: Awaited<ReturnType<typeof genAIRepo.getJobDes>>['data']) => {
      if (data.job_description) return data.job_description

      const description = data['Job Description']?.trim()
      const responsibilities = data.Responsibilities ?? []
      const requirements = data.Requirements ?? []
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
          experience: experience.value || undefined,
          qualification: qualification.value || undefined,
          employment_type: employmentType.value || undefined,
          skills: skills.value.length ? skills.value : undefined,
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
      jobTitle?: string
      experience?: string
      qualification?: string
      employmentType?: string
      skills?: string[]
    }) => {
      if (details.jobTitle !== undefined) jobTitle.value = details.jobTitle
      if (details.experience !== undefined) experience.value = details.experience
      if (details.qualification !== undefined) qualification.value = details.qualification
      if (details.employmentType !== undefined) employmentType.value = details.employmentType
      if (details.skills !== undefined) skills.value = details.skills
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
      jobTitle.value = ''
      experience.value = ''
      qualification.value = ''
      employmentType.value = ''
      skills.value = []
      jobDescription.value = ''
      jobQuestions.value = []
    }

    return {
      // state
      jobTitle,
      experience,
      qualification,
      employmentType,
      skills,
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
