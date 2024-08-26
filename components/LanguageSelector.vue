<template>
  <div class="ml-4 flex items-center gap-2">
    <label class="font-bold">{{ $t('Languages') }}: </label>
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

const options = locales.value
  .filter(lang => lang.name && lang.code)
  .map(lang => ({ label: lang.name, value: lang.code }))
  
const currentLang = options.find((lang) => lang.value === locale.value)
const selectedLang = ref(currentLang || options[0])
</script>
