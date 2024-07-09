<template>
  <section class="mx-2 mb-4 mt-2 lg:mb-10">
    <div
      v-for="(exp, index) in experience"
      :key="index"
      :class="`mb-4 flex flex-col pb-2 lg:pb-4 print:ml-0 print:mr-0 print:border-none ${index < experience.length - 1 ? 'border-b border-gray-300' : ''}`"
    >
      <div
        class="grid grid-cols-[150px_1fr] md:grid-cols-[260px_1fr] lg:grid-cols-[320px_1fr] print:break-inside-avoid print:grid-cols-[260px_1fr]"
      >
        <p class="text-sm md:text-base lg:text-lg print:text-base">
          {{ formatTimeRange(exp.fromMonth, exp.fromYear, exp.toMonth, exp.toYear) }}
        </p>
        <div>
          <h3 class="font-bold md:text-lg lg:text-xl print:text-lg">{{ exp.companyName }}</h3>
          <p class="mb-1 text-sm leading-tight text-gray-500 md:leading-normal lg:text-base print:text-sm">
            {{ exp.industry }}
          </p>
          <template v-for="detail in ['position', 'fieldOfActivity', 'careerStage', 'focus']" :key="exp[detail]">
            <p class="text-sm md:text-base lg:text-lg print:text-base">
              <span v-if="detail === 'focus'" class="text-sm font-bold md:text-base lg:text-lg print:text-base">
                Focus:&nbsp;
              </span>
              {{ exp[detail] }}
            </p>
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
