export default function useIndustryList() {
  const { t } = useI18n()

  const industryList = computed(() => {
    const options = [
      {
        label: t('Architecture, Real Estate Services'),
        value: 'Architecture, Real Estate Services',
      },
      {
        label: t('Automotive Industry, Suppliers'),
        value: 'Automotive Industry, Suppliers',
      },
      {
        label: t('Banks, Finance, Insurance'),
        value: 'Banks, Finance, Insurance',
      },
      {
        label: t('Construction, Crafts, Manufacturing'),
        value: 'Construction, Crafts, Manufacturing',
      },
      {
        label: t('Mining, Metal Industry'),
        value: 'Mining, Metal Industry',
      },
      {
        label: t('Biotechnology, Chemistry, Pharmacy and Medicine'),
        value: 'Biotechnology, Chemistry, Pharmacy and Medicine',
      },
      {
        label: t('Service Industry'),
        value: 'Service Industry',
      },
      {
        label: t('Electronics, Electrical Engineering, Technology'),
        value: 'Electronics, Electrical Engineering, Technology',
      },
      {
        label: t('Energy industry, raw materials'),
        value: 'Energy industry, raw materials',
      },
      {
        label: t('Precision mechanics and optics'),
        value: 'Precision mechanics and optics',
      },
      {
        label: t('Research and Teaching/ Education'),
        value: 'Research and Teaching/ Education',
      },
      {
        label: t('Tourism, hotel and gastronomy industry'),
        value: 'Tourism, hotel and gastronomy industry',
      },
      {
        label: t('Health and Social care'),
        value: 'Health and Social care',
      },
      {
        label: t('Graphics and Design'),
        value: 'Graphics and Design',
      },
      {
        label: t('Trading and Sales'),
        value: 'Trading and Sales',
      },
      {
        label: t('Internet, multimedia'),
        value: 'Internet, multimedia',
      },
      {
        label: t('Information technology'),
        value: 'Information technology',
      },
      {
        label: t('Consumer goods food and beverage'),
        value: 'Consumer goods food and beverage',
      },
      {
        label: t('Arts and cultural industries'),
        value: 'Arts and cultural industries',
      },
      {
        label: t('Agriculture and forestry'),
        value: 'Agriculture and forestry',
      },
      {
        label: t('Aeronautics and aerospace industries'),
        value: 'Aeronautics and aerospace industries',
      },
      {
        label: t('Machinery and Plant engineering'),
        value: 'Machinery and Plant engineering',
      },
      {
        label: t('Print and broadcast media, publishing'),
        value: 'Print and broadcast media, publishing',
      },
      {
        label: t('Human resources'),
        value: 'Human resources',
      },
      {
        label: t('Sports and fitness industry'),
        value: 'Sports and fitness industry',
      },
      {
        label: t('Textile and clothing sector'),
        value: 'Textile and clothing sector',
      },
      {
        label: t('Transport and logistics'),
        value: 'Transport and logistics',
      },
      {
        label: t('Waste management and recycling business'),
        value: 'Waste management and recycling business',
      },
      {
        label: t('Consultancy'),
        value: 'Consultancy',
      },
      {
        label: t('Associations and clubs'),
        value: 'Associations and clubs',
      },
      {
        label: t('Marketing and advertisment'),
        value: 'Marketing and advertisment',
      },
      {
        label: t('Tax consulting and auditing'),
        value: 'Tax consulting and auditing',
      },
      {
        label: t('Public service / Civil Service'),
        value: 'Public service / Civil Service',
      },
      {
        label: t('Other sectors'),
        value: 'Other sectors',
      },
    ]
    return options
  })

  // Legacy way was to fetch this list from BE. And all other lists were static so calling this was uselss.
  // const generalStore = useGeneralStore()
  // const { industryList } = storeToRefs(useGeneralStore())

  // watch(
  //   locale,
  //   async () => {
  //     await generalStore.getIndustryList()
  //   },
  //   { immediate: true },
  // )

  return { industryList }
}
