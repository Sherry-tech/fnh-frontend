<template>
  <CardLoading v-if="fetchingFavorites" />

  <template v-if="favorites?.length">
    <BaseCard class="mb-4">
      <template #content> {{ favorites.length }} liked Candidates </template>
    </BaseCard>
    <RecruitingSearchCard
      v-for="candidate in favorites"
      isLiked
      :candidateDetails="candidate.Candidate[0]"
      :candidateEmail="candidate.candidateEmail"
      forFavorite
      :likes="candidate.Candidate[0].rsLikes"
    />
  </template>
</template>

<script setup lang="ts">
const RSStore = useRSStrore()
const { favorites } = storeToRefs(RSStore)
const fetchingFavorites = ref<boolean>(false)

onMounted(async () => {
  fetchingFavorites.value = true
  await RSStore.getFavorites()
  fetchingFavorites.value = false
})
</script>
