<template>
  <div>
    <h1 v-if="isLoading">Loading</h1>
    <div v-auto-animate class="grid gap-6">
      <template v-if="selectedIndex < 0">
        <CommonCandidateProfileCard
          v-for="(candidate, index) in candidates"
          :key="candidate?._id?.$oid"
          :candidate-details="candidate"
          @show-detail="handleShowDetail(index)"
        />
      </template>

      <template v-else>
        <CommonCandidateProfileCard :detail-visible="true" :candidate-details="candidates[selectedIndex]" @hide-detail="handleHideDetail" />
        <CandidateDashboardSkills :isEditable="false" :candidate-skills="candidates[selectedIndex]?.canSkill" />
        <CandidateDashboardExperience
          :isEditable="false"
          :candidate-experience="candidates[selectedIndex]?.canPracExp"
        />
        <CandidateDashboardEducation :isEditable="false" :candidate-education="candidates[selectedIndex]?.canEdu" />
        <CandidateDashboardLanguages :isEditable="false" :candidate-languages="candidates[selectedIndex]?.canLang" />
        <CandidateDashboardCertificates :isEditable="false" :candidate-docs="candidates[selectedIndex]?.canDocs" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SharedCandidateDetail } from '~/ts/types/candidateManagement.types'

definePageMeta({
  layout: 'base-layout'
})

const { getSharedCandidates } = useCandidateManagementStore()
const { sharedCandidatesList, isLoading } = storeToRefs(useCandidateManagementStore())

const route = useRoute()

const email = atob(route.query.e as string).split(';')[0]
const bookingId = route.query.bookingId as string

getSharedCandidates(email, bookingId)

const candidates = computed(() => {
  if (!sharedCandidatesList.value) return []
  const candidateList = Object.values(sharedCandidatesList.value)
  return candidateList.toSpliced(candidateList.length - 2) as SharedCandidateDetail[]
})

const selectedIndex = ref<number>(-1)

const handleShowDetail = (index: number) => {
  selectedIndex.value = index
  setTimeout(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  })
}

const handleHideDetail = () => {
  selectedIndex.value = -1
}
</script>
