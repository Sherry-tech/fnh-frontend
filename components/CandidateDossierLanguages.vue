<template>
  <div class="mb-3 ml-10 mr-10 grid grid-cols-[150px_1fr] gap-52 print:gap-10 p-3 print:ml-0 print:mr-0">
    <p class="text-lg">{{ $t('global.candidate.languages') }}</p>
    <div>
      <div v-for="(lang, index) in languages" :key="index" class="mb-4">
        <p class="mb-1 text-lg">{{ $t(lang.languageName) }}</p>
        <BaseProgressBar :value="lang.expertLevelScore">
          <span class="text-sm">{{ $t(lang.expertLevel) }}</span>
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
