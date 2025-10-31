<template>
  <section>
    <BaseCard pt:body="gap-0" pt:caption="gap-0">
      <template #content>
        <div>
          <div
            v-if="title || $slots.icons"
            class="flex items-center justify-between"
            :class="{ 'mb-10 border-b border-primary-500 pb-2': hasBorder }"
          >
            <p class="text-2xl font-medium" :class="[props.titleStyles]">
              {{ title }}
              <span class="ml-1 text-primary-500">{{ required ? '*' : '' }}</span>
            </p>
            <div :class="{ 'ml-2 flex-1': stretchedIcons }">
              <slot name="icons" />
            </div>
          </div>
          <div v-auto-animate>
            <slot />
          </div>
        </div>
      </template>
    </BaseCard>
  </section>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title?: string
    border?: boolean
    stretchedIcons?: boolean
    required?: boolean
    titleStyles?: string
  }>(),
  {
    title: undefined,
    border: false,
    stretchedIcons: false,
  },
)

const hasBorder = computed(() => {
  if (props.border) return true
  if (props.title && !props.border) return false
  if (props.title) return true
})
</script>
