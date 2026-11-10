<script setup lang="ts">
import type { PropType } from 'vue'
import type { PrecireData } from '~/ts/types/candidateManagement.types'
import usePrecireOptimalValues from '~/composables/usePrecireOptimalValues'
import usePrecireDescription from '~/composables/usePrecireDescription'
import { usePrecireDynamicDescription } from '~/composables/usePrecireDynamicDescription'
import {
  precireKey,
  precireNamesDe,
  precireDescriptionsDe,
  precireDynamicDescriptionsDe,
} from '~/composables/usePrecireGermanTexts'

const props = defineProps({
  chartData: {
    type: Array as () => PrecireData['precireResult'],
    required: true,
  },
  // Department key into the static `usePrecireOptimalValues` table (teleprompter). Ignored when
  // `optimalValues` is given.
  category: {
    type: String,
    required: true,
  },
  // The job's AI-generated optimal percentile (1–100) per construct, keyed by lowercase construct
  // name (imap `precire-optimal`). When set, it is the only source of optimal values.
  optimalValues: {
    type: Object as PropType<Record<string, number>>,
    default: undefined,
  },
  // Native hover title on each bar ("Directing: 8").
  tooltip: {
    type: Boolean,
    default: true,
  },
  // Opt-in: let the chart fill its section instead of the 800px reading width
  // the closeup/PDF pages rely on.
  fullWidth: {
    type: Boolean,
    default: false,
  },
})

// Bind v-model:show-full-data to render the "Show full data" switch in the card
// header. Left unbound (undefined), no switch is shown and the parent decides
// which traits to pass in.
const showFullData = defineModel<boolean | undefined>('showFullData', { default: undefined })

const { t, locale } = useI18n()
const isGerman = computed(() => locale.value === 'de')

type Level = 'high' | 'mid' | 'low'

// Capsule fill gradient (light top → full colour at the base) and the ink for
// the score printed inside it. Amber gets dark ink; white on amber is unreadable.
const LEVEL_STYLE: Record<Level, { from: string; to: string; ink: string }> = {
  high: { from: '#8ACBC3', to: '#4FA39B', ink: '#FFFFFF' },
  mid: { from: '#F8DAA8', to: '#F2BE6E', ink: '#6B4A12' },
  low: { from: '#F0938C', to: '#E5534B', ink: '#FFFFFF' },
}

// Above this many traits the bars narrow and the labels tilt (the full 28-trait set).
const DENSE_AFTER = 12

const optimalValuesData = usePrecireOptimalValues()
const dummyPrecire = useDummyPrecire()
const descriptions = usePrecireDescription()
const dynamicDescriptions = usePrecireDynamicDescription()
// The English tables keyed like the German ones, as a fallback for names whose spelling differs
// from the table key ("Goal Oriented" vs "Goal oriented").
const descriptionsByKey: Record<string, string> = Object.fromEntries(
  descriptions.map(d => [precireKey(d.key), d.value]),
)
const dynamicByKey: Record<string, string[]> = Object.fromEntries(
  Object.entries(dynamicDescriptions).map(([name, phrases]) => [precireKey(name), phrases]),
)

const optimalValues = computed(() => {
  return optimalValuesData[props.category as keyof typeof optimalValuesData] || []
})

const precireData = computed(() => {
  return props.chartData.length > 0 ? props.chartData : dummyPrecire
})

const capitalize = (str: string): string => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

const formatTitle = (precireValueTitle: string) => {
  if (precireValueTitle.includes('_')) {
    return capitalize(
      precireValueTitle
        .split('_')
        .map(subStr => capitalize(subStr))
        .join(' '),
    )
  }
  return capitalize(precireValueTitle)
}

// The analysis writes construct names as the model returned them ("self_confident",
// "Goal_oriented", occasionally "self confident"); the AI optimal values use lowercase snake case.
const constructKey = (name: string) => name.trim().toLowerCase().replace(/[\s-]+/g, '_')

// On the bars' 0–10 scale. AI values are percentiles, rounded exactly like the candidate's score.
const findOptimalValue = (precireValueTitle: string): number | undefined => {
  if (props.optimalValues) {
    const percentile = props.optimalValues[constructKey(precireValueTitle)]
    return typeof percentile === 'number' ? Math.round(percentile / 10) : undefined
  }
  return optimalValues.value.find(obj => {
    return obj.precireResult.toLocaleLowerCase() === precireValueTitle.toLocaleLowerCase()
  })?.optimalValue
}

// With an optimal value the colour shows distance from it (≤1 on target, ≤3 close,
// otherwise far off). Without one it falls back to the score itself.
const getLevel = (score: number, optimalValue?: number): Level => {
  if (optimalValue === undefined) {
    if (score >= 7) return 'high'
    if (score >= 4) return 'mid'
    return 'low'
  }
  const distance = Math.abs(score - optimalValue)
  if (distance <= 1) return 'high'
  if (distance <= 3) return 'mid'
  return 'low'
}

const bars = computed(() => {
  return precireData.value.map(item => {
    const percentile = item.resultDetails[0]?.percentile || 0
    const score = Math.round(percentile / 10)
    const optimalValue = findOptimalValue(item.results)
    return {
      key: item.results,
      label: (isGerman.value && precireNamesDe[precireKey(item.results)]) || formatTitle(item.results),
      percentile,
      score,
      optimalValue,
      level: getLevel(score, optimalValue),
    }
  })
})

type Bar = (typeof bars.value)[number]

const isDense = computed(() => bars.value.length > DENSE_AFTER)
const hasOptimalValues = computed(() => bars.value.some(bar => bar.optimalValue !== undefined))

const barSummary = (bar: Bar) =>
  bar.optimalValue === undefined
    ? `${bar.label}: ${bar.score}`
    : `${bar.label}: ${bar.score} · ${t('candidateManagement.precireOptimalValue')}: ${bar.optimalValue}`

const legend = computed(() => {
  const labels: Record<Level, string> = hasOptimalValues.value
    ? {
        high: t('candidateManagement.precireLegendOnTarget'),
        mid: t('candidateManagement.precireLegendNearTarget'),
        low: t('candidateManagement.precireLegendOffTarget'),
      }
    : {
        high: t('candidateManagement.precireLegendHigh'),
        mid: t('candidateManagement.precireLegendMedium'),
        low: t('candidateManagement.precireLegendLow'),
      }
  return (['high', 'mid', 'low'] as Level[]).map(level => ({ level, label: labels[level] }))
})

// Nothing is pre-selected; hovering, focusing or tapping a bar selects it.
const selectedKey = ref('')
const selected = computed(() => bars.value.find(bar => bar.key === selectedKey.value))
const selectBar = (bar: Bar) => {
  selectedKey.value = bar.key
}

// The copy is banded by percentile (0–100), not by the 0–10 bar score.
const setDynamicPhrase = (percentile: number, title: string, key: string) => {
  const dynamicPhrase = isGerman.value
    ? precireDynamicDescriptionsDe[precireKey(key)]
    : dynamicDescriptions[title as keyof typeof dynamicDescriptions] || dynamicByKey[precireKey(key)]
  if (!dynamicPhrase) {
    return ''
  }
  if (percentile <= 20) {
    return dynamicPhrase[0]
  }
  if (percentile <= 40) {
    return dynamicPhrase[1]
  }
  if (percentile <= 60) {
    return dynamicPhrase[2]
  }
  if (percentile <= 80) {
    return dynamicPhrase[3]
  }
  if (percentile <= 100) {
    return dynamicPhrase[4]
  }
  return ''
}

const selectedDescription = computed(() => {
  if (!selected.value) return ''
  const key = precireKey(selected.value.key)
  if (isGerman.value) return precireDescriptionsDe[key] || ''
  return descriptions.find(d => d.key === selected.value?.label)?.value || descriptionsByKey[key] || ''
})

const selectedDynamicDescription = computed(() => {
  if (!selected.value) return ''
  return setDynamicPhrase(selected.value.percentile, selected.value.label, selected.value.key)
})

const fillStyle = (bar: Bar) => {
  const { from, to } = LEVEL_STYLE[bar.level]
  return { height: `${bar.score * 10}%`, background: `linear-gradient(180deg, ${from} 0%, ${to} 100%)` }
}
</script>

<template>
  <div
    class="mx-auto w-full rounded-xl border border-[#E8ECF0] bg-[#FAFBFC] p-4 shadow-[0_1px_2px_rgba(45,55,72,0.04),0_4px_16px_rgba(45,55,72,0.04)] sm:px-6 sm:py-5"
    :class="fullWidth ? 'max-w-none' : 'max-w-[800px]'"
  >
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <ul class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#718096]">
        <li v-for="item in legend" :key="item.level" class="flex items-center gap-1.5">
          <span class="h-2.5 w-2.5 rounded-[3px]" :style="{ background: LEVEL_STYLE[item.level].to }" />
          {{ item.label }}
        </li>
        <li v-if="hasOptimalValues" class="flex items-center gap-1.5">
          <span class="h-[3px] w-3.5 rounded-full bg-[#2D3748]" />
          {{ $t('candidateManagement.precireOptimalValue') }}
        </li>
      </ul>
      <label v-if="showFullData !== undefined" class="flex cursor-pointer items-center gap-3 text-sm text-[#2D3748]">
        <span>{{ $t('candidateManagement.showFullData') }}</span>
        <BaseToggleSwitch v-model="showFullData" />
      </label>
    </div>

    <div class="relative" :class="fullWidth ? 'h-[320px] md:h-[400px] xl:h-[440px]' : 'h-[300px]'">
      <div class="h-full" :class="{ 'overflow-x-auto overflow-y-hidden': isDense }">
        <div class="flex h-full" :class="isDense ? 'min-w-[560px] pl-10' : 'gap-2'" role="list">
          <button
            v-for="bar in bars"
            :key="bar.key"
            type="button"
            role="listitem"
            class="flex min-w-0 flex-1 flex-col items-center focus:outline-none"
            :title="tooltip ? barSummary(bar) : undefined"
            :aria-label="barSummary(bar)"
            :aria-pressed="bar.key === selectedKey"
            @mouseenter="selectBar(bar)"
            @focus="selectBar(bar)"
            @click="selectBar(bar)"
          >
            <!-- Dense bars are too thin to print inside; the selected score sits above the track. -->
            <span class="h-6 text-xs font-semibold leading-6 text-[#2D3748]">
              {{ isDense && bar.key === selectedKey ? bar.score : '' }}
            </span>

            <div class="flex min-h-0 w-full flex-1 justify-center">
              <div
                class="relative h-full rounded-full bg-[#EDF1F4] outline outline-2 outline-offset-4 transition-[outline-color] duration-150"
                :class="[
                  isDense ? 'w-[60%] max-w-[18px]' : 'w-11',
                  bar.key === selectedKey ? 'outline-[#6EC6D6]' : 'outline-transparent',
                ]"
              >
                <div class="absolute inset-x-0 bottom-0 flex justify-center rounded-full" :style="fillStyle(bar)">
                  <span
                    v-if="!isDense && bar.score >= 2"
                    class="relative z-20 mt-3 text-[15px] font-bold leading-none"
                    :style="{ color: LEVEL_STYLE[bar.level].ink }"
                  >
                    {{ bar.score }}
                  </span>
                </div>
                <!-- The job's optimal value: a line across the track at that height, drawn under the
                     score so the number stays readable when the two are close. -->
                <span
                  v-if="bar.optimalValue !== undefined"
                  aria-hidden="true"
                  class="pointer-events-none absolute z-10 h-[3px] rounded-full bg-[#2D3748]"
                  :class="isDense ? '-inset-x-[3px]' : '-inset-x-1.5'"
                  :style="{
                    bottom: `${bar.optimalValue * 10}%`,
                    transform: 'translateY(50%)',
                    boxShadow: '0 0 0 1.5px #FFFFFF',
                  }"
                />
                <!-- A 0–1 fill is shorter than the number, so print it just above. -->
                <span
                  v-if="!isDense && bar.score < 2"
                  class="absolute inset-x-0 z-20 text-center text-[15px] font-bold leading-none text-[#2D3748]"
                  :style="{ bottom: `calc(${bar.score * 10}% + 8px)` }"
                >
                  {{ bar.score }}
                </span>
              </div>
            </div>

            <span
              v-if="!isDense"
              class="mt-3 w-full truncate text-center text-[13px]"
              :class="bar.key === selectedKey ? 'font-semibold text-[#2D3748]' : 'text-[#718096]'"
            >
              {{ bar.label }}
            </span>
            <span v-else class="relative mt-2 h-[84px] w-full">
              <span
                class="absolute right-1/2 top-0 origin-top-right -rotate-[40deg] whitespace-nowrap text-[11px]"
                :class="bar.key === selectedKey ? 'font-semibold text-[#2D3748]' : 'text-[#718096]'"
              >
                {{ bar.label }}
              </span>
            </span>
          </button>
        </div>
      </div>
      <slot v-if="$slots.wrapper" name="wrapper" />
    </div>

    <div v-if="selected" class="mt-5 border-t border-[#E8ECF0] pt-5 text-center">
      <h3 class="text-xl font-bold text-[#2D3748]">
        {{ selected.label }}
      </h3>
      <div class="mt-3 flex flex-wrap justify-center gap-2.5 text-sm text-[#718096]">
        <span class="inline-flex items-center gap-1.5 rounded-full border border-[#E8ECF0] bg-white px-3.5 py-1.5">
          <span class="h-2 w-2 rounded-full" :style="{ background: LEVEL_STYLE[selected.level].to }" />
          {{ $t('candidateManagement.precireCandidateResult') }}:
          <b class="font-semibold text-[#2D3748]">{{ selected.score }}</b>
        </span>
        <span
          v-if="selected.optimalValue !== undefined"
          class="inline-flex items-center gap-1.5 rounded-full border border-[#E8ECF0] bg-white px-3.5 py-1.5"
        >
          {{ $t('candidateManagement.precireOptimalValue') }}:
          <b class="font-semibold text-[#2D3748]">{{ selected.optimalValue }}</b>
        </span>
      </div>
      <p v-if="selectedDescription" class="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-[#718096]">
        {{ selectedDescription }}
      </p>
      <p v-if="selectedDynamicDescription" class="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-[#718096]">
        {{ selectedDynamicDescription }}
      </p>
    </div>
    <p v-else class="mt-5 border-t border-[#E8ECF0] pt-5 text-center text-sm text-[#A0AEC0]">
      {{ $t('candidateManagement.precireSelectHint') }}
    </p>
  </div>
</template>
