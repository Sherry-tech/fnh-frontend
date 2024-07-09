export default function useIsProd(): boolean {
  return useRuntimeConfig().public.apiUrl.includes('metru.de')
}
