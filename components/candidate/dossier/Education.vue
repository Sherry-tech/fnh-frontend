<template>
  <CandidateDossierSection>
    <CandidateDossierEntry
      v-for="(edu, index) in education"
      :key="index"
      :class="index < education.length - 1 ? 'border-b border-gray-300' : ''"
    >
      <CandidateDossierGrid>
        <!-- Left column -->
        <CandidateDossierTimeRange
          :timeRange="formatTimeRange(edu.courseFromMonth, edu.courseFromYear, edu.courseToMonth, edu.courseToYear)"
          :duration="getActivityDuration(edu.courseFromMonth, edu.courseFromYear, edu.courseToMonth, edu.courseToYear)"
        />
        <!-- Right column: **NOTE** if you change classes in this column, you will have to change them as well in ""./Experience.vue" -->
        <div>
          <h3 class="font-bold md:text-lg lg:text-xl print:text-lg">{{ edu.university }}</h3>
					<p class="text-sm mb-1 md:text-base lg:text-lg print:text-base">
						{{ edu.courseName }}
					</p>
					<p class="text-sm md:text-base lg:text-lg print:text-base">
						{{ edu.graduationType }}
					</p>
					<p class="text-sm md:text-base lg:text-lg print:text-base">
						<CandidateDossierFocus />
						{{ edu.focus }}
					</p>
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
