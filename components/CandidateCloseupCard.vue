<template>
  <NuxtLink
    :to="to"
    activeClass="after:absolute after:top-0 after:bottom-0 after:left-0 after:right-0 after:border-8 after:rounded-lg after:border-primary-500"
  >
    <BaseCard
      pt:body="block p-0"
      pt:root="h-full"
      pt:caption="hidden"
      :pt:content="[
        'flex p-0 relative flex-row gap-8 md:flex-col justify-between md:justify-normal text-center h-full',
        reversed ? 'flex-row-reverse' : '',
      ]"
    >
      <template #content>
        <div
          :style="{
            backgroundImage: `url('${backgroundUrl}')`,
          }"
          :class="[
            `h-[130px] w-[130px] bg-contain bg-left-top bg-no-repeat md:h-[170px] md:w-full md:bg-left-top xl:h-[240px]`,
            reversed ? 'bg-right-top md:bg-right-top' : '',
          ]"
        />

        <div class="w-[170px] self-start p-3 md:mb-14 md:w-full md:self-auto">
          <div class="my-4 font-bold lg:text-2xl">{{ heading }}</div>
          <div class="text-sm md:text-base">{{ description }}</div>
        </div>
      </template>

      <template #footer>
        <div v-if="isShopCard">
          <div class="mb-2 text-xl text-primary-500">{{ price }} €<sup>*</sup></div>
          <div class="text-right text-gray-500"><sub>*</sub>One year validity</div>
        </div>
      </template>
    </BaseCard>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { CloseupCard } from '~/ts/types/candidate.types'

const { to, backgroundUrl, description, heading, isShopCard, reversed, price } = defineProps<CloseupCard>()
</script>
