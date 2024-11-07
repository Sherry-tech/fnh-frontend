<template>
  <NuxtLayout name="default">
    <section class="bg-surface-100 grid h-screen content-center">
      <div class="mx-auto max-w-screen-xl px-4 py-8 lg:px-6 lg:py-16">
        <div class="mx-auto max-w-screen-sm text-center">
          <h1 class="mb-4 text-7xl font-extrabold tracking-tight text-primary-500 lg:text-9xl">
            404
          </h1>
          <p class="mb-4 text-3xl font-bold tracking-tight text-surface-700 md:text-4xl">
            {{ $t("Something's missing.") }}
          </p>
          <p class="mb-4 text-lg font-light text-surface-800">
            {{$t("Sorry, we can't find that page. You'll find lots to explore on the home page.")}}"
          </p>
          <NuxtLink to="/"><BaseButton>{{$t('Back to Home')}}</BaseButton></NuxtLink>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>

<script setup lang="ts">
const {applyDefaultColor} = useCIStyle()

applyDefaultColor()
</script>
