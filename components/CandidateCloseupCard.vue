<template>
  <NuxtLink
    :to="to"
    activeClass="after:absolute after:top-0 after:bottom-0 after:left-0 after:right-0 after:border-8 after:rounded-lg after:border-primary-500"
  >
    <BaseCard
      class="h-full"
      pt:body="p-0"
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
            `h-[130px] w-[130px] bg-contain bg-left-top bg-no-repeat md:h-[170px] md:w-full md:bg-left-top xl:h-[260px]`,
            reversed ? 'bg-right-top md:bg-right-top' : '',
            imgCenter ? '!md:bg-center !bg-center' : '',
            imgRT ? 'bg-right-top md:bg-right-top' : '',
          ]"
        />

        <div class="relative h-full w-[170px] self-start p-3 pb-16 md:w-full md:flex-1 md:pb-24">
          <div class="my-4 font-bold lg:text-2xl">{{ heading }}</div>
          <div class="text-sm md:text-base">{{ description }}</div>
          <div v-if="isShopCard" class="absolute bottom-2 left-0 right-0 mt-3">
            <div class="text-xl font-bold text-primary-500 md:mb-2 md:text-2xl">{{ price }} €<sup>*</sup></div>
            <div
              class="mr-2 text-sm font-normal text-gray-500"
              :class="[reversed ? 'text-left md:text-right' : 'text-right']"
            >
              <sup>*</sup>One year validity
            </div>
          </div>
        </div>
      </template>

      <!-- <template #footer>
        
      </template> -->
    </BaseCard>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { CloseupCard } from '~/ts/types/candidate.types'

const { to, backgroundUrl, description, heading, isShopCard, reversed, price, imgRT, imgCenter } =
  defineProps<CloseupCard>()
</script>
