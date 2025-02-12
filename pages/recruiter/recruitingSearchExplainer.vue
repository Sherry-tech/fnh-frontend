<template>
  <iframe
    class="frame"
    :src="locale === 'en' ? 'https://www.metru.io/recruiting-search-en' : 'https://www.metru.io/recruiting-search'"
    style="border: none; position: relative; height: 1000px; width: 100%"
    title="Recruiting search explainer"
  ></iframe>

  <div class="mt-4 text-center">
    <BaseButton
      :label="!recruiterInfo?.rsEnabled ? 'Proceed to subscription' : 'Continue with Recruiting search'"
      @click="handleClick"
      severity="secondary"
    />
  </div>
</template>

<script setup lang="ts">
const { locale } = useI18n()
const { recruiterInfo } = useRecruiterStore()
const handleClick = () => {
  localStorage.setItem('rsExplainerViewed', 'true')
  if (recruiterInfo?.rsEnabled) navigateTo('/recruiter/recruitingSearch/search')
  else navigateTo('/recruiter/recruitingSearchSubscriptionDetail')
}
</script>
