export default function useFieldsOfActivity() {
  const { t } = useI18n()

  const fieldsOfActivity = computed(() => {
    const options = [
      t('Administration/processing'),
      t('Education and training'),
      t('Customer service/customer care'),
      t('Design and layout'),
      t('Management/strategic management'),
      t('Craft trades'),
      t('Hotel and catering'),
      t('Engineering/development and construction'),
      t('Maintenance'),
      t('IT information technology'),
      t('Logistics and Transport'),
      t('Marketing'),
      t('Medicine and Health'),
      t('Scientific Research'),
      t('Human Resources'),
      t('Production'),
      t('Project Management'),
      t('Quality Management'),
      t('Accounting/Finance'),
      t('Law'),
      t('Editorial/Documentation'),
      t('Security/Civil Protection'),
      t('Distribution/Sales'),
      t('Other Professions'),
    ]
    return options.map(value => ({ label: value, value: value }))
  })

  return { fieldsOfActivity }
}
