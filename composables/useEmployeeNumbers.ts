export default function useEmployeeNumbers() {
  const { t } = useI18n()

  const employeeNumbers = computed(() => {
    const options = [
      t('global.numberOfEmployees.option1'),
      t('global.numberOfEmployees.option2'),
      t('global.numberOfEmployees.option3'),
      t('global.numberOfEmployees.option4'),
      t('global.numberOfEmployees.option5'),
      t('global.numberOfEmployees.option6'),
    ]
    return options.map(value => ({ label: value, value: value }))
  })

  return { employeeNumbers }
}
