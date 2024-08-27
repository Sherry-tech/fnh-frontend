export default function useEmploymentTypes() {
  const { t } = useI18n()

  const employmentTypes = computed(() => {
    const options = [
      {
        label: t('Full Time'),
        value: 'Full Time',
      },
      {
        label: t('Part Time'),
        value: 'Part Time',
      },
      {
        label: t('Temporary appointment'),
        value: 'Temporary appointment',
      },
      {
        label: t('Internship'),
        value: 'Internship',
      },
      {
        label: t('Permanent employment'),
        value: 'Permanent employment',
      },
      {
        label: t('Apprenticeship'),
        value: 'Apprenticeship',
      },
      {
        label: t('Contract for work'),
        value: 'Contract for work',
      },
      {
        label: t('Freelance'),
        value: 'Freelance',
      },
    ]
    return options
  })

  return { employmentTypes }
}
