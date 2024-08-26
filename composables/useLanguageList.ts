export default function useLanguageList() {
  // const { t } = useI18n()

  const languageList = computed(() => {
    const options = [
      'Arabic',
      'Chinese',
      'Czech',
      'Danish',
      'Dutch',
      'English',
      'Finnish',
      'French',
      'German',
      'Greek',
      'Hebrew',
      'Hungarian',
      'Italian',
      'Japanese',
      'Korean',
      'Norwegian',
      'Polish',
      'Portuguese',
      'Romanian',
      'Russian',
      'Spanish',
      'Swedish',
      'Turkish',
    ]
    return options.map(value => ({ label: value, value: value }))
  })

  const languageExpertLevel = computed(() => {
    const options = [
      {
        label: 'Certified A1',
        value: 30,
      },
      {
        label: 'Certified A2',
        value: 35,
      },
      {
        label: 'Basic Knowledge',
        value: 40,
      },
      {
        label: 'Certified B1',
        value: 45,
      },
      {
        label: 'Good',
        value: 50,
      },
      {
        label: 'Certified B2',
        value: 65,
      },
      {
        label: 'Fluent',
        value: 70,
      },
      {
        label: 'Certified C1',
        value: 80,
      },
      {
        label: 'Certified C2',
        value: 94,
      },
      {
        label: 'Mother Tongue',
        value: 99,
      },
    ]
    return options
  })

  return { languageList, languageExpertLevel }
}
