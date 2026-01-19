// composables/useChat.ts
export const useChat = () => {
  const { $chat } = useNuxtApp()
  return $chat
}
