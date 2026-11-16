// `label`/`value` are i18n keys; `value` is translated before it is saved as the closeup's
// `evaluatedField`, so the stored string depends on the UI locale at analysis time.
// `precireKey` is the locale-independent key into `usePrecireOptimalValues` (undefined: no table).
const FIELDS: { label: string; value: string; precireKey?: string; de?: string }[] = [
  {
    label: 'Administration/processing',
    value: 'Administration',
    precireKey: 'Administration',
    de: 'Administration / Sachbearbeitung',
  },
  {
    label: 'Education and training',
    value: 'Education and training',
    precireKey: 'Education And Training',
    de: 'Bildung und Weiterbildung',
  },
  {
    label: 'Customer service/customer care',
    value: 'Customer service/customer care',
    precireKey: 'Customer service',
    de: 'Kundenservice / Kundenbetreuung',
  },
  {
    label: 'Design and layout',
    value: 'Design and layout',
    precireKey: 'Design And Layout',
    de: 'Design und Gestaltung',
  },
  { label: 'Craft trades', value: 'Craft trades', precireKey: 'Craft Trades', de: 'Handwerkliche Berufe' },
  {
    label: 'Hotel and catering',
    value: 'Hotel and catering',
    precireKey: 'Hotel And Catering',
    de: 'Hotel- und Gastronomiewesen',
  },
  {
    label: 'Engineering/development and construction',
    value: 'Engineering',
    precireKey: 'Engineering',
    de: 'Ingenieurwesen / Entwicklung und Bau',
  },
  { label: 'Maintenance', value: 'Maintenance', precireKey: 'Maintenance', de: 'Wartung / Instandhaltung' },
  {
    label: 'IT information technology',
    value: 'IT information technology',
    precireKey: 'IT Information Technology',
    de: 'IT / Informationstechnologie',
  },
  {
    label: 'Logistics and Transport',
    value: 'Logistics and Transport',
    precireKey: 'Logistics And Transport',
    de: 'Logistik und Transport',
  },
  { label: 'Marketing', value: 'Marketing', precireKey: 'Marketing', de: 'Marketing' },
  {
    label: 'Medicine and Health',
    value: 'Medicine and Health',
    precireKey: 'Medicine And Health',
    de: 'Medizin und Gesundheit',
  },
  {
    label: 'Scientific Research',
    value: 'Scientific Research',
    precireKey: 'Scientific Research',
    de: 'Wissenschaftliche Forschung',
  },
  {
    label: 'Human Resources',
    value: 'Human Resources',
    precireKey: 'Human Resources',
    de: 'Personalwesen / Human Resources',
  },
  { label: 'Production', value: 'Production', precireKey: 'Production', de: 'Produktion' },
  {
    label: 'Project Management',
    value: 'Project Management',
    precireKey: 'Project Management',
    de: 'Projektmanagement',
  },
  {
    label: 'Quality Management',
    value: 'Quality Management',
    precireKey: 'Quality Management',
    de: 'Qualitätsmanagement',
  },
  { label: 'Accounting/Finance', value: 'Accounting', precireKey: 'Accounting', de: 'Rechnungswesen / Finanzen' },
  { label: 'Law', value: 'Law', precireKey: 'Law', de: 'Recht' },
  { label: 'Editorial/Documentation', value: 'Editorial', precireKey: 'Editorial', de: 'Redaktion / Dokumentation' },
  { label: 'Security/Civil Protection', value: 'Security', precireKey: 'Security', de: 'Sicherheit / Zivilschutz' },
  { label: 'Distribution/Sales', value: 'Sales', precireKey: 'Sales', de: 'Vertrieb / Verkauf' },
  { label: 'Other Professions', value: 'Other Professions' },
]

// Case, spacing and punctuation differ between saved values ("IT / Informationstechnologie",
// "Customer service/customer care") and the table keys, so compare letters/digits only.
const normalize = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')

// Every spelling a field can be saved under (i18n keys, German text, table key) → table key.
// `de` mirrors `lang/de/fieldsOfActivity.json` (keys without a German entry stay English). The
// JSON can't be imported here: the i18n build plugin compiles it into message functions.
const ALIASES = new Map<string, string>()
for (const f of FIELDS) {
  if (!f.precireKey) continue
  for (const s of [f.value, f.label, f.precireKey, f.de]) if (s) ALIASES.set(normalize(s), f.precireKey)
}

// Maps a saved field of activity (any locale) to its `usePrecireOptimalValues` key.
export function toPrecireCategory(field?: string | null): string {
  if (!field) return ''
  return ALIASES.get(normalize(field)) ?? ALIASES.get(normalize(field.split('/')[0])) ?? ''
}

export default function useFieldsOfActivity() {
  const { t } = useI18n()

  const fieldsOfActivity = computed(() => FIELDS.map(f => ({ label: t(f.label), value: t(f.value) })))

  return { fieldsOfActivity }
}
