<template>
  <div class="mb-3 ml-10 mr-10 grid grid-cols-[150px_1fr] gap-52 print:gap-10 border-b border-gray-300 p-3 pb-5 print:ml-0 print:mr-0">
    <p class="text-lg">{{ $t('global.candidate.skills') }}</p>
    <ul class="list-disc pl-4">
      <li v-for="(skill, index) in skills" :key="index" class="text-lg">{{ $t(skill.skillLabel) }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { CandidateSkill } from '~/ts/types/candidate.types'

defineProps<{
  skills: CandidateSkill[]
}>()
</script>