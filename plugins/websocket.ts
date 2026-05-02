import Chat from '../utils/chat'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  // const URL = config.public.apiUrl
  const path = config.public.isProd ? 'find-hire.de:8000/chat' : 'mstagedev.de/chat'

  // Create the single instance
  const chat = new Chat(path)

  // Provide it globally to the Nuxt App
  return {
    provide: {
      chat: chat,
    },
  }
})
