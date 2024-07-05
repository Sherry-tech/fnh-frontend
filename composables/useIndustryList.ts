export default function useIndustryList() {
  const { locale } = useI18n()
  const generalStore = useGeneralStore()
  const { industryList } = storeToRefs(useGeneralStore())

  watch(
    locale,
    async () => {
      await generalStore.getIndustryList()
    },
    { immediate: true },
  )

  return { industryList }
}
