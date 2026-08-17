<script setup lang="ts">
import type { PrecireData } from '~/ts/types/candidateManagement.types'
import usePrecireOptimalValues from '~/composables/usePrecireOptimalValues'
import usePrecireDescription from '~/composables/usePrecireDescription'
import { usePrecireDynamicDescription } from '~/composables/usePrecireDynamicDescription'

const props = defineProps({
  chartData: {
    type: Array as () => PrecireData['precireResult'],
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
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

const optimalValuesData = usePrecireOptimalValues()
const dummyPrecire = useDummyPrecire()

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

const getBarColor = (precireValueTitle: string, precireValue: number) => {
  const aspireValue = optimalValues.value.find(obj => {
    return obj.precireResult.toLocaleLowerCase() == precireValueTitle
  })?.optimalValue
  const val = Math.round(precireValue / 10)
  // No optimal value for this category/trait — fall back to colouring by the candidate result itself
  if (!aspireValue) {
    if (val >= 7) return '#35A49D'
    if (val >= 4) return '#FABC60'
    return '#EF4136'
  }
  if (Math.abs(val - aspireValue) <= 1) {
    return '#35A49D'
  }
  if (Math.abs(val - aspireValue) <= 3) {
    return '#FABC60'
  }
  if (Math.abs(val - aspireValue) > 3) {
    return '#EF4136'
  }
  return '#35A49D'
}

const chartDataProcessed = computed(() => {
  console.log('DATA', precireData.value)
  const labels = precireData.value.map(item => item.results)
  const data = precireData.value.map(item => Math.round((item.resultDetails[0]?.percentile || 0) / 10))
  const backgroundColors = precireData.value.map(item => {
    const title = item.results
    const value = item.resultDetails[0]?.percentile || 0
    return getBarColor(title, value)
  })

  return {
    labels,
    datasets: [
      {
        label: 'Percentile',
        data,
        backgroundColor: backgroundColors,
        borderColor: backgroundColors,
        borderWidth: 1,
      },
    ],
  }
})

const chartOptions = computed(() => {
  return {
    // Full width would otherwise scale the height with the 2:1 default ratio and
    // push the chart off screen — pin it to the wrapper's height instead.
    maintainAspectRatio: !props.fullWidth,
    scales: {
      y: {
        beginAtZero: true,
        max: 10,
        ticks: {
          callback(value: number) {
            return `${value}`
          },
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },

      tooltip: props.tooltip
        ? {
            position: 'nearest',
            yAlign: 'bottom',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            displayColors: false,
            boxPadding: 6,
            bodySpacing: 4,
            titleSpacing: 4,
            titleMarginBottom: 6,
            z: 9999,
            callbacks: {
              label(context: any) {
                let label = context.dataset.label || ''
                if (label) {
                  label += ': '
                }
                if (context.parsed.y !== null) {
                  label += `${context.parsed.y}`
                }
                return label
              },
            },
          }
        : false,
    },
    onHover: (event: any, chartElement: any) => {
      if (chartElement.length > 0) {
        const { index } = chartElement[0]
        const label = chartDataProcessed.value.labels[index]
        const value = chartDataProcessed.value.datasets[0].data[index]
        updateHoveredData(label, value)
      }
    },
  }
})

const descriptions = usePrecireDescription()
const dynamicDescriptions = usePrecireDynamicDescription()

const hoveredLabel = ref('')
const hoveredValue = ref(0)
const hoveredDescription = ref('')
const hoveredDynamicDescription = ref('')
const hoveredOptimalValue = ref<number | undefined>()

const updateHoveredData = (label: string, value: number) => {
  if (!label || !value) return
  const formattedLabel = formatTitle(label)
  hoveredLabel.value = formattedLabel
  hoveredValue.value = value
  hoveredDescription.value = descriptions.find(d => d.key === formattedLabel)?.value || ''
  hoveredDynamicDescription.value = setDynamicPhrase(value, formattedLabel)
  const optimalValue = optimalValues.value.find(obj => {
    return obj.precireResult.toLocaleLowerCase() === label.toLocaleLowerCase()
  })?.optimalValue
  hoveredOptimalValue.value = optimalValue
}

const setDynamicPhrase = (precireValue: number, title: string) => {
  const dynamicPhrase = dynamicDescriptions[title as keyof typeof dynamicDescriptions]
  if (!dynamicPhrase) {
    return ''
  }
  if (precireValue <= 20) {
    return dynamicPhrase[0]
  }
  if (precireValue <= 40) {
    return dynamicPhrase[1]
  }
  if (precireValue <= 60) {
    return dynamicPhrase[2]
  }
  if (precireValue <= 80) {
    return dynamicPhrase[3]
  }
  if (precireValue <= 100) {
    return dynamicPhrase[4]
  }
  return ''
}

onMounted(() => {
  if (precireData.value.length > 0) {
    const firstItem = precireData.value[0]
    // updateHoveredData(firstItem.results, firstItem.resultDetails[0]?.percentile || 0)
  }
})
</script>

<template>
  <div class="mx-auto w-full rounded-lg border border-gray-300 p-4" :class="fullWidth ? 'max-w-none' : 'max-w-[800px]'">
    <div class="relative" :class="{ 'h-[320px] md:h-[400px] xl:h-[440px]': fullWidth }">
      <BaseChart
        type="bar"
        :data="chartDataProcessed"
        :options="chartOptions"
        :class="{ 'h-full w-full': fullWidth }"
      />
      <slot name="wrapper" v-if="$slots.wrapper" />
    </div>
    <div v-if="hoveredLabel" class="mt-4 text-center">
      <h3 class="text-2xl font-bold">
        {{ hoveredLabel }}
      </h3>
      <p class="text-lg">Candidate Result: {{ hoveredValue }}</p>
      <p class="text-lg">Optimal Value: {{ hoveredOptimalValue }}</p>
      <p class="mt-2 text-base">
        {{ hoveredDescription }}
      </p>
      <p class="mt-4 text-base">
        {{ hoveredDynamicDescription }}
      </p>
    </div>
  </div>
</template>
