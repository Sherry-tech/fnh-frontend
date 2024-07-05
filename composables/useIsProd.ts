export default function useIsProd() {
  return useRuntimeConfig().public.isProd
}
