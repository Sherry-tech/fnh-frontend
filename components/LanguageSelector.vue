<template>
  <div class="ml-4 flex items-center gap-2">
    <label class="font-bold">{{ $t('global.candidate.languages') }}: </label>
    <PrimeSelect
      v-model="selectedLang"
      :options="options"
      optionLabel="label"
      class="w-40 text-sm"
      @change="setLocale(selectedLang.value)"
    />
  </div>
</template>

<script setup lang="ts">
const { setLocale, locales, locale } = useI18n()

// Each language is listed under its own name, as language pickers usually do, so the list reads the
// same whatever language is active (nuxt.config only carries the English names).
const NATIVE_NAMES: Record<string, string> = { en: 'English', de: 'Deutsch', es: 'Español' }
const options = locales.value
  .filter(lang => lang.name && lang.code)
  .map(lang => ({ label: NATIVE_NAMES[lang.code] ?? lang.name, value: lang.code }))
  
const currentLang = options.find((lang) => lang.value === locale.value)
const selectedLang = ref(currentLang || options[0])
</script>
