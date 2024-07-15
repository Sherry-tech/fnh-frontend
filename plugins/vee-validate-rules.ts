import * as yup from 'yup'
import { configure } from 'vee-validate'
import { alpha_spaces, alpha_num } from '@vee-validate/rules'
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
  const { locale } = $i18n

  // Try to use rarely as this can effect initial bundle size
  // defineRule('alpha_spaces', alpha_spaces)

  yup.addMethod(yup.string, 'alpha_spaces', function (message) {
    return this.test('alpha_spaces', message || 'Only alphabetic characters and spaces are allowed', value =>
      alpha_spaces(value, [locale.value]),
    )
  })

  yup.addMethod(yup.string, 'is_password_equal', function (keyToMatch, message) {
    return this.test('is_password_equal', message, (value, testContext) => {
      if (testContext.parent[keyToMatch] === value) return true
      return false
    })
  })

  yup.addMethod(yup.string, 'alpha_num', function (message) {
    return this.test('alpha_num', message || 'Only alphanumeric characters are allowed', value =>
      alpha_num(value, [locale.value]),
    )
  })

  yup.addMethod(yup.string, 'no_spaces', function (message) {
    return this.matches(/^(\S+)$/, message || 'No spaces allowed')
  })

  // We can also import and define all vee-validate provided rules in needed.
  // Object.entries(all).forEach(([name, rule]) => {
  //   defineRule(name, rule);
  // });

  return {
    provide: { yup },
  }
})
