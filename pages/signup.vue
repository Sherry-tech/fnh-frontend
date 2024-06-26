<template>
  <div class="relative grid h-screen max-h-[1000px] min-h-[700px] grid-cols-12 overflow-hidden bg-white 2xl:container">
    <img src="@/assets/images/logos/metru-logo.svg" alt="metru-logo" class="absolute left-0 top-0 z-10 m-6 w-32" />
    <loginBlob class="absolute" />
    <loginBlobClipPath class="absolute" />

    <h1
      class="after:clip-login absolute w-full pt-16 text-center text-8xl font-normal text-primary-500 after:absolute after:left-0 after:top-0 after:w-full after:pt-16 after:text-center after:text-white after:content-[attr(data-text)]"
      :data-text="$t('signup.welcomeText')"
    >
      {{ $t('signup.welcomeText') }}
    </h1>

    <div class="z-10 col-start-9 col-end-11 content-center justify-stretch">
      <div class="flex flex-row gap-8">
        <NuxtLink class="w-1/2 border-b-2 border-surface-700 text-surface-700" activeClass="!border-secondary !text-secondary" to="/signup/login">{{
          $t('signup.loginButton')
        }}</NuxtLink>
        <NuxtLink
          class="w-1/2 border-b-2 border-surface-700 text-surface-700"
          activeClass="!border-secondary !text-secondary"
          to="/signup/newAccount"
          >{{ $t('signup.newAccountButton') }}</NuxtLink
        >
      </div>
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
import loginBlob from '~/assets/images/login/loginBlob.svg?skipsvgo'
import loginBlobClipPath from '~/assets/images/login/loginBlobClipPath.svg?skipsvgo'
</script>

<style lang="scss">
.after\:clip-login::after {
  clip-path: url(#svgTextPath);
}

// .bg-primary-gradient {
//   @apply bg-gradient-to-r from-primary-500 from-30% to-white to-30%;
// }
</style>
