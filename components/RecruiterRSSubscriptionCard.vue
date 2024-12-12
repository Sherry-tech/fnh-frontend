<template>
  <BaseCard class="relative cursor-pointer">
    <template #content>
      <div @click="emit('setActivePlan', plan)">
        <div
          v-if="active"
          class="absolute bottom-0 left-0 right-0 top-0 z-10 rounded-lg border-8 border-primary-500"
        ></div>
        <div v-if="bestPrice" class="absolute left-4 top-4 rounded-md bg-primary-500 px-3 py-2">
          {{ $t('recruitingSearch.bestPrice') }}
        </div>
        <div class="flex flex-col items-center justify-center gap-3">
          <div class="font-semibold">
            {{ headline }}
          </div>
          <div>
            {{ description }}
          </div>
          <div>
            {{ description2 }}
          </div>
          <div>
            {{ description3 }}
          </div>
        </div>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import { Plan } from '~/ts/types/recruitingSearch.types'

const emit = defineEmits(['setActivePlan'])

const props = defineProps<{
  plan: Plan
  active: boolean
  bestPrice: boolean
  headline: string
  description: string
  description2: string
  description3: string
}>()
</script>
