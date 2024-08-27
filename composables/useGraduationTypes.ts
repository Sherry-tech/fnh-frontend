export default function useGraduationTypes() {
  const { t } = useI18n()

  const graduationTypes = computed(() => {
    const options = [
      {
        label: t('Certificate of Secondary Education'),
        value: 'Certificate of Secondary Education',
      },
      {
        label: t('O Level'),
        value: 'O Level',
      },
      {
        label: t('AS Level'),
        value: 'AS Level',
      },
      {
        label: t('A Level'),
        value: 'A Level',
      },
      {
        label: t('Finished Apprenticeship'),
        value: 'Finished Apprenticeship',
      },
      {
        label: t('Bachelor of Arts'),
        value: 'Bachelor of Arts',
      },
      {
        label: t('Bachelor of Business Administration'),
        value: 'Bachelor of Business Administration',
      },
      {
        label: t('Bachelor of Fine Arts'),
        value: 'Bachelor of Fine Arts',
      },
      {
        label: t('Bachelor of Music'),
        value: 'Bachelor of Music',
      },
      {
        label: t('Bachelor of Musical Arts'),
        value: 'Bachelor of Musical Arts',
      },
      {
        label: t('Bachelor of Engineering'),
        value: 'Bachelor of Engineering',
      },
      {
        label: t('Bachelor of Science'),
        value: 'Bachelor of Science',
      },
      {
        label: t('Bachelor of Education'),
        value: 'Bachelor of Education',
      },
      {
        label: t('Bachelor of Laws'),
        value: 'Bachelor of Laws',
      },
      {
        label: t('Master of Arts'),
        value: 'Master of Arts',
      },
      {
        label: t('Master of Business Administration'),
        value: 'Master of Business Administration',
      },
      {
        label: t('Master of Education'),
        value: 'Master of Education',
      },
      {
        label: t('Master of Engineering'),
        value: 'Master of Engineering',
      },
      {
        label: t('Master of Fine Arts'),
        value: 'Master of Fine Arts',
      },
      {
        label: t('Master of Laws'),
        value: 'Master of Laws',
      },
      {
        label: t('Master of Music'),
        value: 'Master of Music',
      },
      {
        label: t('Master of Science'),
        value: 'Master of Science',
      },
      {
        label: t('Graduate engineer'),
        value: 'Graduate engineer',
      },
      {
        label: t('Other qualification'),
        value: 'Other qualification',
      },
    ]
    return options
  })

  return { graduationTypes }
}
