import { defineRule, configure } from 'vee-validate';
import { required } from '@vee-validate/rules';
//https://vee-validate.logaretm.com/v4/api/configuration/
export default defineNuxtPlugin((nuxtApp) => {
  // Global configuration settings
  configure({
    validateOnBlur: false
  });

  // Try to use rarely as this can effect initial bundle size
  // defineRule('required', required);

});