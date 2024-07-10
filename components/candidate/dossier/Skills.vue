<template>
  <div
    class="mb-4 grid grid-cols-[150px_1fr] border-b border-gray-300 pb-2 md:grid-cols-[260px_1fr] lg:grid-cols-1 lg:border-none print:ml-0 print:mr-0 print:break-inside-avoid print:grid-cols-1 print:border-none"
  >
    <p class="text-sm md:text-base lg:text-lg lg:font-bold print:text-base print:font-bold print:mb-6">
      {{ $t('global.candidate.skills') }}
    </p>
    <ul class="list-disc pl-4">
      <li v-for="(skill, index) in skills" :key="index" class="text-sm md:text-base lg:text-lg print:text-base">
        {{ skill.skillLabel }}
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { CandidateSkill } from '~/ts/types/candidate.types'

defineProps<{
  skills: CandidateSkill[]
}>()
</script>
