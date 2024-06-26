<template>
  <div class="h-screen flex items-center">
    <PrimeCard class="w-1/4 mx-auto text-center">
      <template #title> <div class="text-secondary text-xl">{{ title }}</div></template>
      <template #subtitle>
        <div class="text-primary-500"> likes: {{ likes }}</div></template>
      <template #content>
        <p class="mb-2">
          Welcome to Metru
        </p>
      </template>
      <template #footer>
        <div class="flex gap-4 mt-1 justify-center">
          <BaseButton @click="incrementLikes">Like it more</BaseButton>
          <BaseButton @click="logOut">Logout</BaseButton>
        </div>
      </template>
    </PrimeCard>
  </div>
</template>

<script setup lang="ts">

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

let incrementLikes = () => likes.value ++


</script>
