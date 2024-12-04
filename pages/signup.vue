<template>
  <div class="relative grid h-auto min-h-[800px] grid-cols-8 overflow-hidden bg-white 2xl:container lg:grid-cols-12">
    <div class="absolute z-10 w-full p-10 text-center lg:p-6 lg:text-left">
      <img src="@/assets/images/logos/metru-logo.svg?url" alt="metru-logo" class="inline-block w-48 lg:w-32" />
    </div>
    <loginBlob class="absolute hidden lg:block" />
    <loginBlobClipPath class="absolute hidden lg:block" />

    <h1
      class="after:clip-login absolute hidden w-full pt-16 text-center text-8xl font-normal text-primary-500 after:absolute after:left-0 after:top-0 after:w-full after:pt-16 after:text-center after:text-white after:content-[attr(data-text)] lg:block"
      :data-text="$t('signup.welcomeText')"
    >
      {{ $t('signup.welcomeText') }}
    </h1>

    <div
      v-auto-animate
      class="z-10 col-start-2 col-end-8 mb-32 mt-36 content-center justify-stretch md:col-start-3 md:col-end-7 lg:col-start-9 lg:col-end-11"
    >
      <h1 class="mb-10 w-full text-center text-6xl font-normal text-primary-500 lg:hidden">
        {{ $t('signup.welcomeText') }}
      </h1>
      <div v-if="showButtons" class="flex flex-row gap-8">
        <NuxtLink
          class="w-1/2 border-b-2 border-surface-700 text-surface-700"
          activeClass="!border-secondary-500 !text-secondary-500"
          :to="`/signup/login${queryParams}`"
          replace
          >{{ $t('signup.loginButton') }}</NuxtLink
        >
        <NuxtLink
          class="w-1/2 border-b-2 border-surface-700 text-surface-700"
          activeClass="!border-secondary-500 !text-secondary-500"
          :to="`/signup/newAccount`"
          replace
          >{{ $t('signup.newAccountButton') }}</NuxtLink
        >
      </div>
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import loginBlob from '~/assets/images/login/loginBlob.svg?skipsvgo'
import loginBlobClipPath from '~/assets/images/login/loginBlobClipPath.svg?skipsvgo'
import qs from 'qs'

definePageMeta({
  layout: 'signup-layout',
})

const router = useRouter()
const route = useRoute()

const queryParams = computed(() => {
  if (Object.keys(route.query).length) {
    return '?' + qs.stringify(route.query)
  } else return ''
})

const showButtons = computed(() => {
  const paths: RouteLocationRaw[] = ['/signup/confirmEmail', '/signup/resetPassword']
  return !paths.includes(router.currentRoute.value.path)
})
</script>

<style lang="scss">
.after\:clip-login::after {
  clip-path: url(#svgTextPath);
}
</style>
