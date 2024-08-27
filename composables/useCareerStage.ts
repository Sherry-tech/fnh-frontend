export default function useCareerStage() {
  const { t } = useI18n()

  const careerStages = computed(() => {
    const options = [
      {
        label: t('Student'),
        value: 'Student',
      },
      {
        label: t('Volunteer'),
        value: 'Volunteer',
      },
      {
        label: t('Job starter'),
        value: 'Job Starter', // Note the capital S is required here for backwards compatibility. This key depends on BE.
      },
      {
        label: t('Professional'),
        value: 'Professional Experienced',
      },
      {
        label: t('Expert'),
        value: 'Expert', // Note the capital E is required here for backwards compatibility. This key depends on BE.
      },
    ]
    return options
  })

  return { careerStages }
}
