import * as yup from 'yup'
import { configure } from 'vee-validate'
import { alpha_num, regex } from '@vee-validate/rules'
//https://vee-validate.logaretm.com/v4/api/configuration/

declare module 'yup' {
  interface StringSchema {
    alpha_spaces(message?: string): this
    alpha_num(message?: string): this
    no_spaces(message?: string): this
    is_password_equal(keyToMatch: string, message?: string): this
  }
}

export default defineNuxtPlugin(_nuxtApp => {
  // Global configuration settings
  configure({
    validateOnBlur: false,
  })

  const { $i18n } = useNuxtApp()
  const { locale, t } = $i18n

  yup.setLocale({
    // use constant translation keys for messages without values
    mixed: {
      required: value => {
        return t('global.yup.required', { value: value.label || value.path })
      },
    },
    string: {
      email: value => t('global.yup.email', { value: value.label || value.path }),
      min: value => t('global.yup.min', { value: value.min }),
      max: t('global.yup.max'),
    },
  })

  yup.addMethod(yup.string, 'alpha_spaces', function (message) {
    return this.test('alpha_spaces', message, (value, context) => {
      // Unicode letters (ü, é, ñ …), spaces, hyphens and apostrophes — independent of UI locale
      if (!value || /^[\p{L}\s'’-]+$/u.test(value)) return true
      return context.createError({ message: message || t('global.yup.alpha_spaces') })
    }
    )
  })

  yup.addMethod(yup.string, 'is_password_equal', function (keyToMatch, message) {
    return this.test('is_password_equal', message, (value, context) => {
      if (context.parent[keyToMatch] === value) return true
      return context.createError({ message: message || t('global.yup.is_password_equal') })
    })
  })

  yup.addMethod(yup.string, 'alpha_num', function (message) {
    return this.test('alpha_num', message, (value, context) => {
      if (alpha_num(value, [locale.value])) return true
      return context.createError({ message: message || t('global.yup.alpha_num') })
    })
  })

  yup.addMethod(yup.string, 'no_spaces', function (message) {
    return this.test('alpha_num', message, (value, context) => {
      if (regex(value, { regex: /^(\S+)$/ })) return true
      return context.createError({ message: message || t('global.yup.no_spaces') })
    })
  })

  return {
    provide: { yup },
  }
})
