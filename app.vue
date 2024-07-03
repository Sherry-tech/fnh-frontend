<template>
  <Head>
    <Title>Metru</Title>
    <Meta name="description" content="Metru Website" />
    <Link href="https://d1sge3z4c43rq6.cloudfront.net/fonts/metru-fonts.css" rel="stylesheet" />
  </Head>
  <PrimeToast />
  <!-- <BaseLoginPasswordInput name="password" type="password"/> -->
  <div v-auto-animate>
    <NuxtLayout>
      <div v-auto-animate>
        <NuxtPage />
      </div>
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts"></script>
