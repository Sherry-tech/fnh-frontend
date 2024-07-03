import type { Industrylist } from "~/ts/types/general.types"

export const generalRepository = ({ $apiV1, $i18n } = useNuxtApp()) => ({
  getIndustryList() {
    const { locale } = $i18n
    return $apiV1<Industrylist[]>({
      method: 'GET',
      url: `/industrylist/${locale.value === 'de' ? 'gb' : 'en' }`,
    })
  },
})
