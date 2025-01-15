<template>
  <section class="mb-7">
    <div
      v-for="(exp, index) in experience"
      :key="index"
      :class="`mb-3 ml-10 mr-10 flex flex-col p-3 print:ml-0 print:mr-0 print:border-none ${index < experience.length - 1 ? 'border-b border-gray-300' : ''}`"
    >
      <div class="mb-2 grid grid-cols-[150px_1fr] gap-52 print:gap-10 print:break-inside-avoid">
        <p class="text-lg">
          {{ formatTimeRange(exp.fromMonth, exp.fromYear, exp.toMonth, exp.toYear) }}
        </p>
        <div>
          <h3 class="text-xl font-bold">{{ exp.position }}</h3>
          <p class="mb-2 text-base text-gray-500">{{ exp.industry }}</p>
          <template v-for="detail in ['companyName', 'fieldOfActivity', 'careerStage', 'focus']" :key="exp[detail]">
            <p class="text-lg">{{ exp[detail as keyof typeof exp] }}</p>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CandidatePracticalExp } from '~/ts/types/candidate.types'

defineProps<{
  experience: CandidatePracticalExp[]
}>()
</script>