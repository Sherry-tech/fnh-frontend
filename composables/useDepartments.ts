export const useDepartments = () => {
  const { t } = useI18n()

  const departmentsList = computed(() => {
    const options = [
      {
        label: t('recruiter.settings.userMgmt.departmentsList.humanResources'),
        value: 'Human Resources',
      },
      {
        label: t('recruiter.settings.userMgmt.departmentsList.sales'),
        value: 'Sales',
      },
      {
        label: t('recruiter.settings.userMgmt.departmentsList.marketing'),
        value: 'Marketing',
      },
      {
        label: t('recruiter.settings.userMgmt.departmentsList.engineering'),
        value: 'Engineering',
      },
      {
        label: t('recruiter.settings.userMgmt.departmentsList.finance'),
        value: 'Finance',
      },
      {
        label: t('recruiter.settings.userMgmt.departmentsList.it'),
        value: 'IT',
      },
      {
        label: t('recruiter.settings.userMgmt.departmentsList.customerSupport'),
        value: 'Customer Support',
      },
      {
        label: t('recruiter.settings.userMgmt.departmentsList.legal'),
        value: 'Legal',
      },
      {
        label: t('recruiter.settings.userMgmt.departmentsList.other'),
        value: 'Other',
      },
    ]
    return options
  })

  return { departmentsList }
}
