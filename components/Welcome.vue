<template>
  <div class="flex items-center">
    <PrimeCard class="mx-auto w-1/4 text-center">
      <template #title>
        <h1 class="text-xl text-secondary-500">{{ title }}</h1>
      </template>
      <template #subtitle>
        <h2 class="text-2xl">{{ $t('How do you do?') }}</h2>
      </template>
      <template #content>
        <div class="mb-10 mt-5">
          <h1 class="mb-3 text-lg font-bold">Visit pages:</h1>
          <ul>
            <li>
              <NuxtLink to="/candidate/dossier" target="_blank" class="underline">Candidate Dossier</NuxtLink>
            </li>
						<li>
							<NuxtLink to="/jobs" class="underline">Jobs</NuxtLink>
						</li>
          </ul>
        </div>
      </template>
      <template #footer>
        <div class="mt-1 flex flex-col justify-center gap-4">
          <p class="text-primary">likes: {{ likes }}</p>
          <BaseButton @click="incrementLikes">Like it more</BaseButton>
        </div>
      </template>
    </PrimeCard>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string
  likes: number
}>()

const likes = ref(props.likes || 0)

const incrementLikes = () => likes.value++
</script>
