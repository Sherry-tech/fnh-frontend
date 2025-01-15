<template>
  <section class="mb-7">
    <div
      v-for="(edu, index) in education"
      :key="index"
      :class="`mb-3 ml-10 mr-10 flex flex-col p-3 print:ml-0 print:mr-0 print:border-none ${index < education.length - 1 ? 'border-b border-gray-300' : ''}`"
    >
      <div class="mb-2 grid grid-cols-[150px_1fr] gap-52 print:gap-10 print:break-inside-avoid">
        <p class="text-lg">
          {{ formatTimeRange(edu.courseFromMonth, edu.courseFromYear, edu.courseToMonth, edu.courseToYear) }}
        </p>
        <div>
          <h3 class="mb-2 text-xl font-bold">{{ edu.courseName }}</h3>
          <template v-for="detail in ['university', 'graduationType', 'focus']" :key="edu[detail]">
            <p class="text-lg">{{ edu[detail as keyof typeof edu] }}</p>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CandidateEducation } from '~/ts/types/candidate.types'

defineProps<{
  education: CandidateEducation[]
}>()
</script>
