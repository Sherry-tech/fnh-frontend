<template>
  <CandidateDossierSection>
    <CandidateDossierEntry
      v-for="(exp, index) in experience"
      :key="index"
      :class="index < experience.length - 1 ? 'border-b border-gray-300' : ''"
    >
      <CandidateDossierGrid>
        <!-- Left column -->
        <CandidateDossierTimeRange
          :timeRange="formatTimeRange(exp.fromMonth, exp.fromYear, exp.toMonth, exp.toYear)"
          :duration="getActivityDuration(exp.fromMonth, exp.fromYear, exp.toMonth, exp.toYear)"
        />
        <!-- Right column: **NOTE** if you change classes in this column, you will have to change them as well in ""./Education.vue" -->
        <div>
          <h3 class="font-bold md:text-lg lg:text-xl print:text-lg">{{ exp.position }}</h3>
          <p class="mb-1 text-sm leading-tight text-gray-500 md:leading-normal lg:text-base print:text-sm">
            {{ exp.companyName }}
          </p>
					<p class="text-sm md:text-base lg:text-lg print:text-base">
						{{ exp.industry }}
					</p>
					<p class="text-sm md:text-base lg:text-lg print:text-base">
						{{ exp.fieldOfActivity }}
					</p>
					<p class="text-sm md:text-base lg:text-lg print:text-base">
						{{ exp.careerStage }}
					</p>
					<p class="text-sm md:text-base lg:text-lg print:text-base">
						<CandidateDossierFocus />
						{{ exp.focus }}
					</p>
        </div>
      </CandidateDossierGrid>
    </CandidateDossierEntry>
  </CandidateDossierSection>
</template>

<script setup lang="ts">
import type { CandidatePracticalExp } from '~/ts/types/candidate.types'

defineProps<{
  experience: CandidatePracticalExp[]
}>()
</script>
