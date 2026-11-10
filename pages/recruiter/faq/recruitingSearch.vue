<template>
  <CandidateFaqQuestion :question-meta="questionMeta" prefix="rs" name="recruiterFaq.recruitingSearch" />
</template>

<script setup lang="ts">
// Ported from metru-v1 components/recruiter/recruiter-faq/recruiting-search
const questionMeta = [
  { number: 1, paragraphs: [1, 2] },
  { number: 2, paragraphs: [1, 2] },
  { number: 3, paragraphs: [1, 2] },
  { number: 4, paragraphs: [1] },
  { number: 5, paragraphs: [1, 2] },
  { number: 6, paragraphs: [1] },
  { number: 7, paragraphs: [1] },
  { number: 8, paragraphs: [1, 2, 3] },
  { number: 9, paragraphs: [1] },
  { number: 10, paragraphs: [1] },
  { number: 11, paragraphs: [1] },
  { number: 12, paragraphs: [1] },
  { number: 13, paragraphs: [1] },
  { number: 14, paragraphs: [1, 2] },
]
</script>
