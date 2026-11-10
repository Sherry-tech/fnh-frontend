import dayjs from 'dayjs'
import 'dayjs/locale/de'
import 'dayjs/locale/es'

// Neither dayjs (relative times such as "20 days ago") nor PrimeVue's built-in strings (month and
// day names in the date picker, empty-list messages) follow vue-i18n on their own, so keep both in
// step with the active locale. Date *formats* are left alone: every picker passes its own dateFormat.
const PRIME_DE = {
  dayNames: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
  dayNamesShort: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
  dayNamesMin: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
  monthNames: [
    'Januar',
    'Februar',
    'März',
    'April',
    'Mai',
    'Juni',
    'Juli',
    'August',
    'September',
    'Oktober',
    'November',
    'Dezember',
  ],
  monthNamesShort: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  today: 'Heute',
  clear: 'Zurücksetzen',
  weekHeader: 'KW',
  firstDayOfWeek: 1,
  emptyMessage: 'Keine Optionen verfügbar',
  emptyFilterMessage: 'Keine Ergebnisse gefunden',
  emptySearchMessage: 'Keine Ergebnisse gefunden',
}

export default defineNuxtPlugin(nuxtApp => {
  const primevue = nuxtApp.vueApp.config.globalProperties.$primevue
  const primeLocale = primevue?.config?.locale as Record<string, unknown> | undefined
  // PrimeVue's English defaults, restored when switching back from German.
  const primeDefaults = primeLocale ? Object.fromEntries(Object.keys(PRIME_DE).map(key => [key, primeLocale[key]])) : {}

  const apply = (code: string) => {
    dayjs.locale(code === 'de' || code === 'es' ? code : 'en')
    if (primeLocale) Object.assign(primeLocale, code === 'de' ? PRIME_DE : primeDefaults)
  }

  watch(nuxtApp.$i18n.locale, apply, { immediate: true })
})
