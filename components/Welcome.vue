<template>
  <div class="flex h-screen items-center">
    <PrimeCard class="mx-auto w-1/4 text-center">
      <template #title>
        <div class="text-xl text-secondary">{{ title }}</div></template
      >
      <template #subtitle>
        <div class="text-primary-500">likes: {{ likes }}</div></template
      >
      <template #content>
        <h1 class="text-2xl">{{ $t('welcome') }}</h1>
        <p class="mb-2">Welcome to Metru</p>
      </template>
      <template #footer>
        <div class="mt-1 flex justify-center gap-4">
          <BaseButton @click="incrementLikes">Like it more</BaseButton>
          <BaseButton @click="logOut">Logout</BaseButton>
        </div>
        <div class="mt-1 flex justify-center gap-4">
          <BaseButton @click="setLocale('de')">DE</BaseButton> <BaseButton @click="setLocale('en')">EN</BaseButton>
        </div>
      </template>
    </PrimeCard>
  </div>
</template>

<script setup lang="ts">
const { locale, setLocale } = useI18n()

let authStore = useAuthStore()
let router = useRouter()

let logOut = async () => {
  await authStore.logOut()
  router.push('/signup/login')
}

let props = defineProps({
  title: String,
  likes: Number,
})

const likes = ref(props.likes || 0)

let incrementLikes = () => likes.value++
</script>
