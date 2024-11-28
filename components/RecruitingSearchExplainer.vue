<template>
  <iframe
    class="frame"
    :src="locale === 'en' ? 'https://www.metru.io/recruiting-search-en' : 'https://www.metru.io/recruiting-search'"
    style="border: none; position: relative; height: 1000px; width: 100%"
    title="Recruiting search explainer"
  ></iframe>
</template>

<script setup lang="ts">
const { locale } = useI18n()
</script>
