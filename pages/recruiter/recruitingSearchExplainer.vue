<template>
  <iframe
    class="frame"
    :src="explainerUrl"
    style="border: none; position: relative; height: 1000px; width: 100%"
    title="Recruiting search explainer"
  ></iframe>

  <div class="mt-4 text-center">
    <BaseButton
      :label="
        !recruiterInfo?.rsEnabled
          ? $t('recruitingSearch.proceedSubscription')
          : $t('recruitingSearch.continueRecruiting')
      "
      @click="handleClick"
      severity="secondary"
    />
  </div>
</template>

<script setup lang="ts">
const { locale } = useI18n()
const { recruiterInfo } = useRecruiterStore()

// The explainer copy lives on find-hire.com, not in this app. The site serves its German page
// under /de/; the bare /recruiting-search path redirects to the /en-us/ (English) version, which is
// why German recruiters were shown English text. There is no Spanish page, so es gets English too.
const explainerUrl = computed(() =>
  locale.value === 'de' ? 'https://find-hire.com/de/recruiting-search' : 'https://find-hire.com/recruiting-search-en',
)

const handleClick = () => {
  localStorage.setItem('rsExplainerViewed', 'true')
  if (recruiterInfo?.rsEnabled) navigateTo('/recruiter/recruitingSearch/search')
  else navigateTo('/recruiter/products?product_purchase=RS')
}
</script>
