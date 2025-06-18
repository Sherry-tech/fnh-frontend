<template>
  <section>
    <BaseCard pt:body="gap-0" pt:caption="gap-0">
      <template #content>
        <div>
          <div
            class="flex items-center justify-between"
            :class="{ 'mb-10 border-b border-primary-500 pb-2': hasBorder }"
          >
            <p class="text-2xl font-medium">{{ title }}</p>
            <div>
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
  }>(),
  {
    title: undefined,
    border: false,
  },
)

const hasBorder = computed(() => {
  if (props.border) return true
  if (props.title && !props.border) return false
  if (props.title) return true
})
</script>
