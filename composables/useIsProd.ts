export default function useIsProd(): boolean {
  return useRuntimeConfig().public.apiUrl.includes('find-hire.de')
}
