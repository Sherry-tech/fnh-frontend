<template>
  <CandidateFaqQuestion :question-meta="questionMeta" prefix="ji" name="jobInterviewFaq" />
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
    paragraphs: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  },
  {
    number: 4,
    paragraphs: [1, 2, 3, 4, 5, 6, 7, 8],
  },
  {
    number: 5,
    paragraphs: [1, 2],
  },
  {
    number: 6,
    paragraphs: [1],
  },
  {
    number: 7,
    paragraphs: [1, 2],
  },
  {
    number: 8,
    paragraphs: [1, 2, 3],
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
    paragraphs: [1, 2],
  },
  {
    number: 12,
    paragraphs: [1, 2],
  },
  {
    number: 13,
    paragraphs: [1, 2, 3, 4],
  },
  {
    number: 14,
    paragraphs: [1, 2, 3, 4, 5, 6, 7],
  },
  {
    number: 15,
    paragraphs: [1, 2, 3],
  },
])
</script>
