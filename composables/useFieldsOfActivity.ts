export default function useFieldsOfActivity() {
  const { t } = useI18n()

  const fieldsOfActivity = computed(() => {
    const options = [
      {
        label: t('Administration/processing'),
        value: t('Administration/processing'),
      },
      {
        label: t('Education and training'),
        value: t('Education and training'),
      },
      {
        label: t('Customer service/customer care'),
        value: t('Customer service/customer care'),
      },
      {
        label: t('Design and layout'),
        value: t('Design and layout'),
      },
      {
        label: t('Management/strategic management'),
        value: t('Management/strategic management'),
      },
      {
        label: t('Craft trades'),
        value: t('Craft trades'),
      },
      {
        label: t('Hotel and catering'),
        value: t('Hotel and catering'),
      },
      {
        label: t('Engineering/development and construction'),
        value: t('Engineering/development and construction'),
      },
      {
        label: t('Maintenance'),
        value: t('Maintenance'),
      },
      {
        label: t('IT information technology'),
        value: t('IT information technology'),
      },
      {
        label: t('Logistics and Transport'),
        value: t('Logistics and Transport'),
      },
      {
        label: t('Marketing'),
        value: t('Marketing'),
      },
      {
        label: t('Medicine and Health'),
        value: t('Medicine and Health'),
      },
      {
        label: t('Scientific Research'),
        value: t('Scientific Research'),
      },
      {
        label: t('Human Resources'),
        value: t('Human Resources'),
      },
      {
        label: t('Production'),
        value: t('Production'),
      },
      {
        label: t('Project Management'),
        value: t('Project Management'),
      },
      {
        label: t('Quality Management'),
        value: t('Quality Management'),
      },
      {
        label: t('Accounting/Finance'),
        value: t('Accounting/Finance'),
      },
      {
        label: t('Law'),
        value: t('Law'),
      },
      {
        label: t('Editorial/Documentation'),
        value: t('Editorial/Documentation'),
      },
      {
        label: t('Security/Civil Protection'),
        value: t('Security/Civil Protection'),
      },
      {
        label: t('Distribution/Sales'),
        value: t('Distribution/Sales'),
      },
      {
        label: t('Other Professions'),
        value: t('Other Professions'),
      },
    ]
    return options
  })

  return { fieldsOfActivity }
}
