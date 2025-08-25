<template>
  <div class="relative">
    <BaseAccordion multiple>
      <BaseAccordionPanel
        pt:root:class="mb-4"
        v-for="(item, indx) in items"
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
          <div class="flex items-center gap-3">
            <i :class="`pi ${item.icon}`"></i>
            <span>{{ item.title }}</span>
          </div>
        </BaseAccordionHeader>
        <BaseAccordionContent pt:content:class="bg-white rounded-b-lg">
          <div class="p-4">
            {{ item.content }}
          </div>
        </BaseAccordionContent>
      </BaseAccordionPanel>
    </BaseAccordion>
    <div v-if="disabled" class="absolute inset-0 flex items-center justify-center rounded-lg bg-gray-500 bg-opacity-50">
      <!-- <BaseQRCode value="Jobcode Deactivated" :size="150" />
      <div class="mt-4 text-2xl font-bold text-white">Jobcode deactivated</div> -->
      <img src="/job/jobcode-deactivated.png" alt="disabled image" />
    </div>
  </div>
  <div class="mt-8 flex justify-between">
    <div class="flex gap-2">
      <BaseButton @click="emit('previous')">Previous</BaseButton>
    </div>
    <BaseButton @click="emit('next')">Preview</BaseButton>
  </div>
</template>

<script setup lang="ts">
import type { AccordionHeaderPassThroughMethodOptions } from 'primevue/accordionheader'

defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits(['previous', 'next'])

const items = [
  {
    icon: 'pi-info-circle',
    title: 'General information',
    content: 'Content for general information goes here.',
  },
  {
    icon: 'pi-cog',
    title: 'Interview Settings',
    content: 'Content for interview settings goes here.',
  },
  {
    icon: 'pi-question-circle',
    title: 'Questions',
    content: 'Content for questions goes here.',
  },
  {
    icon: 'pi-chart-bar',
    title: 'Results',
    content: 'Content for results goes here.',
  },
]
</script>
