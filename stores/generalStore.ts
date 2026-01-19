import { generalRepository } from '~/repository/general'

export const useGeneralStore = defineStore('generalStore', () => {
  const generalRepo = generalRepository()

  const industryList = ref<{ label: string; value: string }[]>([])

  const getIndustryList = async () => {
    try {
      const response = await generalRepo.getIndustryList()
      industryList.value = response.data.map((item: any) => {
        const industryKey = item.industryGB ? 'industryGB' : 'industryEN'
        const value = item[industryKey] as string
        return { label: value, value }
      })
      return industryList.value
    } catch (error) {
      console.error(error)
    }
  }

  return { industryList, getIndustryList }
})
