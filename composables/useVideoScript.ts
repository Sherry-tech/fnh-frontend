import { genAIRepository } from '~/repository/genAI'

type VideoScriptContent = { cv: string; cover_letter: string; skills: string }

const videoScriptContent = ref<VideoScriptContent | null>(null)

export const useVideoScript = () => {
  const { showWarning } = useMetruToast()
  const generating = ref(false)

  const generateFromFile = async (file: File, language?: string): Promise<VideoScriptContent | null> => {
    try {
      generating.value = true
      const genRepo = genAIRepository()

      const uploadRes = await genRepo.uploadCVByFile(file)
      const contentRes = await genRepo.getTeleprompterContent(uploadRes.data.extracted_text, language)

      videoScriptContent.value = contentRes.data
      return contentRes.data
    } catch (e) {
      showWarning({ message: 'Failed to generate video script. Please try again.' })
      console.error(e)
      return null
    } finally {
      generating.value = false
    }
  }

  const clearContent = () => {
    videoScriptContent.value = null
  }

  return {
    videoScriptContent: readonly(videoScriptContent),
    generating,
    generateFromFile,
    clearContent,
  }
}
