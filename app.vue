<template>
  <Head>
    <Title>Find & Hire</Title>
    <Meta name="description" content="Find & Hire Website, recruiting and online interviews" />
    <Link href="https://d1sge3z4c43rq6.cloudfront.net/fonts/metru-fonts.css" rel="stylesheet" />
  </Head>
  <PrimeToast />
  <BaseConfirm />
  <div v-auto-animate>
    <NuxtLayout>
      <div v-auto-animate>
        <NuxtPage />
      </div>
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
const { isLoggedIn } = storeToRefs(useAuthStore())
useHead({
  meta: [
    {
      name: 'viewport',
      content: 'width=device-width, initial-scale=1',
    },
  ],

  link: [{ rel: 'icon', href: '/logos/fav.png' }],
})

const { applyDefaultColor } = useCIStyle()

applyDefaultColor()
</script>
