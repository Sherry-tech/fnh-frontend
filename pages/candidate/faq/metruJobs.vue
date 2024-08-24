<template>
  <CandidateFaqQuestion :question-meta="questionMeta" prefix="mj" name="metruJobsFaq" />
</template>

<script setup lang="ts">
const questionMeta = ref<
  {
    number: number
    paragraphs: number[]
  }[]
>([
  {
    number: 1,
    paragraphs: [1],
  },
  {
    number: 2,
    paragraphs: [1],
  },
  {
    number: 3,
    paragraphs: [1],
  },
  {
    number: 4,
    paragraphs: [1],
  },
  {
    number: 5,
    paragraphs: [1],
  },
  {
    number: 6,
    paragraphs: [1],
  },
  {
    number: 7,
    paragraphs: [1],
  },
  {
    number: 8,
    paragraphs: [1],
  },
  {
    number: 9,
    paragraphs: [1],
  },
  {
    number: 10,
    paragraphs: [1],
  },
  {
    number: 11,
    paragraphs: [1],
  },
])
</script>
