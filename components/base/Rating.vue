<template>
  <PrimeRating v-model="value" :stars="stars" :readonly="readonly" @valueChange="handleChange" />
</template>

<script setup lang="ts">
interface Props {
  value?: number
  stars?: number
  readonly?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  value: 0,
  stars: 5,
  readonly: false,
})

const value = ref<number>(props.value)

const emit = defineEmits(['handleChange'])

const handleChange = (e: any) => {
  emit('handleChange', e.value)
}
</script>
