export default function useLanguageList() {
  const { t } = useI18n()

  const languageList = computed(() => {
    const options = [
      { label: t('Arabic'), value: 'Arabic' },
      { label: t('Chinese'), value: 'Chinese' },
      { label: t('Czech'), value: 'Czech' },
      { label: t('Danish'), value: 'Danish' },
      { label: t('Dutch'), value: 'Dutch' },
      { label: t('German'), value: 'German' },
      { label: t('English'), value: 'English' },
      { label: t('Finnish'), value: 'Finnish' },
      { label: t('French'), value: 'French' },
      { label: t('Greek'), value: 'Greek' },
      { label: t('Hebrew'), value: 'Hebrew' },
      { label: t('Hungarian'), value: 'Hungarian' },
      { label: t('Italian'), value: 'Italian' },
      { label: t('Japanese'), value: 'Japanese' },
      { label: t('Korean'), value: 'Korean' },
      { label: t('Norwegian'), value: 'Norwegian' },
      { label: t('Polish'), value: 'Polish' },
      { label: t('Portuguese'), value: 'Portuguese' },
      { label: t('Romanian'), value: 'Romanian' },
      { label: t('Russian'), value: 'Russian' },
      { label: t('Spanish'), value: 'Spanish' },
      { label: t('Swedish'), value: 'Swedish' },
      { label: t('Turkish'), value: 'Turkish' },
    ]
    return options
  })

  const languageExpertLevel = computed(() => {
    const options = [
      {
        label: t('Certified A1'),
        value: 30,
      },
      {
        label: t('Certified A2'),
        value: 35,
      },
      {
        label: t('Basic Knowledge'),
        value: 40,
      },
      {
        label: t('Certified B1'),
        value: 45,
      },
      {
        label: t('Good'),
        value: 50,
      },
      {
        label: t('Certified B2'),
        value: 65,
      },
      {
        label: t('Fluent'),
        value: 70,
      },
      {
        label: t('Certified C1'),
        value: 80,
      },
      {
        label: t('Certified C2'),
        value: 94,
      },
      {
        label: t('Mother Tongue'),
        value: 99,
      },
    ]
    return options
  })

  return { languageList, languageExpertLevel }
}
