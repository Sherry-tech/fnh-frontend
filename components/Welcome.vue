<template>
  <div class="flex items-center">
    <PrimeCard class="mx-auto w-1/4 text-center">
      <template #title>
        <div class="text-xl text-secondary-500">{{ title }}</div></template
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
        </div>
      </template>
    </PrimeCard>
  </div>
</template>

<script setup lang="ts">

const props = defineProps<{
  title: string,
  likes: number,
}>()

const likes = ref(props.likes || 0)

const incrementLikes = () => likes.value++
</script>
