export default function useEmployeeNumbers() {
  const { t } = useI18n()

  const employeeNumbers = computed(() => {
    const options = [
      {
        label: t('1-9 Employees'),
        value: '1-9 Employees',
      },
      {
        label: t('10-49 Employees'),
        value: '10-49 Employees',
      },
      {
        label: t('50-99 Employees'),
        value: '50-99 Employees',
      },
      {
        label: t('100-249 Employees'),
        value: '100-249 Employees',
      },
      {
        label: t('250-499 Employees'),
        value: '250-499 Employees',
      },
      {
        label: t('> 500 Employees'),
        value: '> 500 Employees',
      },
    ]
    return options
  })

  return { employeeNumbers }
}
