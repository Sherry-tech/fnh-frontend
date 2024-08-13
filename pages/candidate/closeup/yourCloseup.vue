<template>
  <CandidateCloseupDashboardHeader />
  <BaseCard pt:body:class="p-[15px] block" pt:caption:class="hidden">
    <template #content>
      <div class="grid grid-cols-1 grid-rows-2 gap-8 md:grid-cols-12 md:grid-rows-1">
        <div class="row-span-1 row-start-2 md:col-span-9 md:row-span-full md:row-start-auto">
          <CandidateCloseupDashboardPdfUpload />
        </div>

        <div class="row-span-1 row-start-1 flex flex-col items-center md:col-span-3 md:row-span-full md:row-start-auto">
          <CandidateCloseupDashboardVideoUpload />
        </div>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts"></script>
