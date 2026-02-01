export const genAIRepository = ({ $apiV3 } = useNuxtApp()) => ({
  getJobDes(data: { job_title: string }) {
    return $apiV3<{ job_description: string }>({
      method: 'POST',
      url: 'ai/jobcode/job-description',
      data,
    })
  },
  getJobQuestions(data: { job_description: string }) {
    return $apiV3<{ questions: { sl_no: number; question: string }[] }>({
      method: 'POST',
      url: 'ai/jobcode/interview-questions',
      data,
    })
  },
})
