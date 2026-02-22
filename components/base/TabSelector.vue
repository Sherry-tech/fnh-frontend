<template>
  <div class="inline-flex items-stretch gap-2 rounded-2xl bg-slate-200 p-2" role="tablist" :aria-label="ariaLabel">
    <button
      v-for="(item, idx) in items"
      :key="String(item.value)"
      ref="tabRefs"
      type="button"
      role="tab"
      class="flex items-center justify-center gap-3 whitespace-nowrap rounded-2xl px-4 py-2 font-semibold transition"
      :class="
        item.value === modelValue
          ? 'bg-white text-primary-500 shadow-sm ring-1 ring-surface-200'
          : 'text-surface-600 hover:bg-white/60'
      "
      :disabled="item.disabled"
      :tabindex="item.value === modelValue ? 0 : -1"
      :aria-selected="item.value === modelValue"
      @click="select(item.value)"
      @keydown="onKeydown($event, idx)"
    >
      <BaseIcon v-if="item.icon" class="prime" :class="item.icon" aria-hidden="true" />
      <span class="leading-none">{{ item.label }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
type TabValue = string | number

export type TabSelectorItem<T extends TabValue = TabValue> = {
  value: T
  label: string
  /** Icon classes used with our BaseIcon (iconify). Example: 'prime-pencil' */
  icon?: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    modelValue: TabValue
    items: TabSelectorItem[]
    ariaLabel?: string
  }>(),
  {
    ariaLabel: 'Tabs',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: TabValue): void
}>()

const tabRefs = ref<HTMLButtonElement[]>([])

const enabledItems = computed(() => props.items.filter(i => !i.disabled))

const select = (value: TabValue) => {
  if (props.items.find(i => i.value === value)?.disabled) return
  emit('update:modelValue', value)
}

const focusByValue = async (value: TabValue) => {
  await nextTick()
  const domIndex = props.items.findIndex(i => i.value === value)
  if (domIndex === -1) return
  tabRefs.value?.[domIndex]?.focus()
}

const onKeydown = (event: KeyboardEvent, idx: number) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return

  event.preventDefault()

  const current = props.items[idx]
  if (!current) return

  const currentEnabledIndex = enabledItems.value.findIndex(i => i.value === current.value)
  if (currentEnabledIndex === -1) return

  const goToEnabledIndex = (newIndex: number) => {
    const next = enabledItems.value[newIndex]
    if (!next) return
    select(next.value)
    void focusByValue(next.value)
  }

  if (event.key === 'Home') return goToEnabledIndex(0)
  if (event.key === 'End') return goToEnabledIndex(enabledItems.value.length - 1)

  const dir = event.key === 'ArrowRight' ? 1 : -1
  const nextIndex = (currentEnabledIndex + dir + enabledItems.value.length) % enabledItems.value.length
  goToEnabledIndex(nextIndex)
}
</script>
