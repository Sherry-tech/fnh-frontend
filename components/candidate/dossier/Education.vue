<template>
  <section class="mx-2 mb-4 mt-2 lg:mb-10">
    <div
      v-for="(edu, index) in education"
      :key="index"
      :class="`mb-4 flex flex-col pb-2 lg:pb-4 print:ml-0 print:mr-0 print:border-none ${index < education.length - 1 ? 'border-b border-gray-300' : ''}`"
    >
      <div
        class="grid grid-cols-[150px_1fr] md:grid-cols-[260px_1fr] lg:grid-cols-[320px_1fr] print:break-inside-avoid print:grid-cols-[260px_1fr]"
      >
        <p class="text-sm md:text-base lg:text-lg print:text-base">
          {{ formatTimeRange(edu.courseFromMonth, edu.courseFromYear, edu.courseToMonth, edu.courseToYear) }}
        </p>
        <div>
          <h3 class="font-bold md:text-lg lg:text-xl print:text-lg">{{ edu.university }}</h3>
          <template v-for="detail in ['courseName', 'graduationType', 'focus']" :key="edu[detail]">
            <p :class="`text-sm ${detail === 'graduationType' ? 'mb-1' : ''} md:text-base lg:text-lg print:text-base`">
              <span v-if="detail === 'focus'" class="text-sm font-bold md:text-base lg:text-lg print:text-base">
                Focus:&nbsp;
              </span>
              {{ edu[detail] }}
            </p>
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
