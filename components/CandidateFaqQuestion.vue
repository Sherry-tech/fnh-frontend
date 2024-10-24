<template>
  <BaseCard pt:body="gap-0" pt:caption="gap-0">
    <template #content>
      <BaseAccordion :value="['0']" multiple>
        <BaseAccordionPanel
          pt:root:class="mb-4"
          v-for="(question, indx) in questions"
          :key="indx.toString()"
          :value="indx.toString()"
        >
          <BaseAccordionHeader
            pt:toggleicon:class="text-white text-base w-6 min-w-6"
            :pt:root="
              ({ context }: AccordionHeaderPassThroughMethodOptions) => ({
                class: [
                  [context.active ? 'bg-primary-500 rounded-lg rounded-b-none' : 'bg-secondary-500 rounded-lg'],
                  'text-xl font-normal text-white',
                ],
              })
            "
          >
            {{ question.title }}
          </BaseAccordionHeader>
          <BaseAccordionContent pt:content:class="bg-white rounded-b-lg">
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
import type { AccordionHeaderPassThroughMethodOptions } from 'primevue/accordionheader'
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
