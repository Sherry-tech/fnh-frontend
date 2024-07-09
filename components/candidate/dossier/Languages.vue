<template>
  <div
    class="grid grid-cols-[150px_1fr] md:grid-cols-[260px_1fr] lg:grid-cols-1 print:ml-0 print:mr-0 print:break-inside-avoid print:grid-cols-1"
  >
    <p class="text-sm md:text-base lg:mb-4 lg:text-lg lg:font-bold print:mb-4 print:text-base print:font-bold">
      {{ $t('global.candidate.languages') }}
    </p>
    <div>
      <div v-for="(lang, index) in languages" :key="index">
        <p class="text-sm md:text-base lg:text-lg print:mb-1 print:text-base">{{ lang.languageName }}</p>
        <BaseProgressBar :value="lang.expertLevelScore" class="mb-2 md:mb-4">
          <span class="text-sm md:text-sm">{{ lang.expertLevel }}</span>
        </BaseProgressBar>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CandidateLang } from '~/ts/types/candidate.types'

defineProps<{
  languages: CandidateLang[]
}>()
</script>
