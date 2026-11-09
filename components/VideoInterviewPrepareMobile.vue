<template>
  <!-- Mobile preparation (screen 03): one checklist instead of the 7-slide carousel in onboarding.vue, which
       desktop keeps. Same tips, phone-specific: Wi-Fi instead of LAN, and Low Power Mode, which blocks the
       question videos' autoplay on iOS. Fills the viewport under the interview header (80 px + 24 px). -->
  <div class="flex min-h-[calc(100dvh-6.5rem)] flex-col px-5 text-surface-900">
    <h1 class="text-[26px] font-bold leading-8">{{ t('videoInterview.prepare.title') }}</h1>
    <p class="mt-2 text-base leading-6 text-surface-600">{{ t('videoInterview.prepare.subtitle') }}</p>

    <ul class="mt-4 divide-y divide-surface-100 overflow-hidden rounded-2xl bg-white">
      <li v-for="tip in TIPS" :key="tip.key" class="flex items-center gap-3 px-4 py-[11px]">
        <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary-50" aria-hidden="true">
          <BaseIcon class="text-sm text-secondary-600" :class="tip.icon" />
        </span>
        <div class="min-w-0">
          <p class="text-base font-bold leading-[22px]">{{ t(`videoInterview.prepare.tips.${tip.key}.title`) }}</p>
          <p class="text-sm leading-[19px] text-surface-600">
            {{ t(`videoInterview.prepare.tips.${tip.key}.detail`) }}
          </p>
        </div>
      </li>
    </ul>

    <div class="sticky bottom-0 mt-auto bg-surface-100 pb-5 pt-4">
      <button type="button" :class="PRIMARY_BUTTON" @click="emit('start')">
        {{ t('videoInterview.prepare.continue') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ start: [] }>()
const { t } = useI18n()

const TIPS = [
  { key: 'quiet', icon: 'ph-bell-slash' },
  { key: 'light', icon: 'ph-sun' },
  { key: 'background', icon: 'ph-image' },
  { key: 'standPhone', icon: 'ph-device-mobile' },
  { key: 'wifi', icon: 'ph-wifi-high' },
  { key: 'lowPower', icon: 'ph-battery-low' },
]

// Orange fill with a label colour picked for contrast (useCIStyle sets --primary-contrast-color).
const PRIMARY_BUTTON =
  'flex h-[52px] w-full items-center justify-center rounded-xl bg-primary-500 text-[17px] font-bold text-[color:var(--primary-contrast-color,#111827)] transition-colors active:bg-primary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-600'
</script>
