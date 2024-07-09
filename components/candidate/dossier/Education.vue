<template>
  <CandidateDossierSection>
    <CandidateDossierEntry
      v-for="(edu, index) in education"
      :key="index"
      :class="index < education.length - 1 ? 'border-b border-gray-300' : ''"
    >
      <CandidateDossierGrid>
        <!-- Left column -->
        <CandidateDossierTimeRange :timeRange="formatTimeRange(edu.fromMonth, edu.fromYear, edu.toMonth, edu.toYear)" />
        <!-- Right column: **NOTE** if you change classes in this column, you will have to change them as well in ""./Experience.vue" -->
        <div>
          <h3 class="font-bold md:text-lg lg:text-xl print:text-lg">{{ edu.university }}</h3>
          <template v-for="detail in ['courseName', 'graduationType', 'focus']" :key="edu[detail]">
            <p :class="`text-sm ${detail === 'graduationType' ? 'mb-1' : ''} md:text-base lg:text-lg print:text-base`">
              <CandidateDossierFocus v-if="detail === 'focus'" />
              {{ edu[detail] }}
            </p>
          </template>
        </div>
      </CandidateDossierGrid>
    </CandidateDossierEntry>
  </CandidateDossierSection>
</template>

<script setup lang="ts">
import type { CandidateEducation } from '~/ts/types/candidate.types'

defineProps<{
  education: CandidateEducation[]
}>()
</script>
