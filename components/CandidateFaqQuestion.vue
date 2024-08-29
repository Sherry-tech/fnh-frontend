<template>
  <BaseCard pt:body="gap-0" pt:caption="gap-0">
    <template #content>
      <BaseAccordion :value="['0']" multiple>
        <BaseAccordionPanel v-for="(question, indx) in questions" :key="indx.toString()" :value="indx.toString()">
          <BaseAccordionHeader>
            {{ question.title }}
          </BaseAccordionHeader>
          <BaseAccordionContent>
            <template v-for="(answer, ind) in question.answer" :key="ind.toString()">
              <div class="mb-3">{{ answer }}</div>
            </template>
          </BaseAccordionContent>
        </BaseAccordionPanel>
      </BaseAccordion>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
const props = defineProps<{
  questionMeta: {
    number: number
    paragraphs: number[]
  }[]
  name: string
  prefix: string
}>()

const { t } = useI18n()

const questions = computed(() => {
  return props.questionMeta.map(question => {
    return {
      title: t(`${props.name}.${props.prefix}q${question.number}`),
      answer: question.paragraphs.map(p => {
        return t(`${props.name}.${props.prefix}a${question.number}p${p}`)
      }),
    }
  })
})
</script>
