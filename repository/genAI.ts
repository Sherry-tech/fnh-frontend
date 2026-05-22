export const genAIRepository = ({ $apiV3 } = useNuxtApp()) => ({
  getJobDes(data: {
    job_title: string
    position: string
    employment_type: string
    location: string
    graduation: string
    field_of_activity: string
    career_stage: string
    industry: string
  }) {
    return $apiV3<{
      job_description?: string
      'Job Description'?: string
      Responsibilities?: string[]
      Requirements?: string[]
    }>({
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
  uploadCVByFile(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return $apiV3<{ filename: string; content_type: string; extracted_text: string }>({
      method: 'POST',
      url: 'ai/cv/upload',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  getTeleprompterContent(cv_text: string, language?: string) {
    return $apiV3<{ cv: string; cover_letter: string; skills: string }>({
      method: 'POST',
      url: 'ai/teleprompter-content',
      data: language ? { cv_text, language } : { cv_text },
    })
  },
})
