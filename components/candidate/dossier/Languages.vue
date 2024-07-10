<template>
  <div
    class="grid grid-cols-[150px_1fr] md:grid-cols-[260px_1fr] lg:grid-cols-1 print:ml-0 print:break-inside-avoid print:grid-cols-1"
  >
    <p class="text-sm md:text-base lg:mb-4 lg:text-lg lg:font-bold print:mb-6 print:text-base print:font-bold">
      {{ $t('global.candidate.languages') }}
    </p>
    <div>
			<!-- VISIBLE IN MEDIA PRINT ONLY -->
      <ul class="list-disc pl-4 hidden print:block">
        <li v-for="(lang, index) in languages" :key="index" class="text-sm md:text-base lg:text-lg print:text-base">
          {{ lang.languageName }}:&nbsp;{{ lang.expertLevel }}
        </li>
      </ul>
			<!-- VISIBLE IN WEB UI -->
      <div v-for="(lang, index) in languages" :key="index" class="print:hidden">
        <p class="text-sm md:text-base lg:text-lg">
          {{ lang.languageName }}
          <span class="hidden"> :&nbsp;{{ lang.expertLevel }} </span>
        </p>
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
