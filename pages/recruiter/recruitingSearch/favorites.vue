<template>
  <CardLoading v-if="fetchingFavorites" :count="10" />

  <template v-if="favorites?.length">
    <BaseCard class="mb-4">
      <template #content> {{ favorites.length }} {{ $t('recruitingSearch.likedCandidates') }} </template>
    </BaseCard>
    <RecruitingSearchCard
      v-for="candidate in favorites"
      isLiked
      :id="candidate.candidateId[0]._id.$oid"
      :candidateDetails="candidate.Candidate[0]"
      :candidateEmail="candidate.candidateEmail"
      forFavorite
      :likes="candidate.Candidate[0].rsLikes"
    />
  </template>
  <BaseCard class="mb-4 text-center" v-else>
    <template #content>{{ $t('recruitingSearch.noCandidates') }} </template>
  </BaseCard>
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
