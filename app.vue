<template>
  <Head>
    <Title>Metru</Title>
    <Meta name="description" content="Metru Website" />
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
})

const { applyDefaultColor } = useCIStyle()

applyDefaultColor()
</script>
