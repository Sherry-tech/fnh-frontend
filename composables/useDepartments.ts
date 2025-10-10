export const useDepartments = () => {
  const { t } = useI18n()

  const departmentsList = computed(() => {
    const options = [
      {
        label: t('Human Resources'),
        value: 'Human Resources',
      },
      {
        label: t('Sales'),
        value: 'Sales',
      },
      {
        label: t('Marketing'),
        value: 'Marketing',
      },
      {
        label: t('Engineering'),
        value: 'Engineering',
      },
      {
        label: t('Finance'),
        value: 'Finance',
      },
      {
        label: t('IT'),
        value: 'IT',
      },
      {
        label: t('Customer Support'),
        value: 'Customer Support',
      },
      {
        label: t('Legal'),
        value: 'Legal',
      },
      {
        label: t('Other'),
        value: 'Other',
      },
    ]
    return options
  })

  return { departmentsList }
}
