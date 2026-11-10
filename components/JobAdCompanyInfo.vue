<template>
  <!-- Sits in the job-ad rail: the people behind the ad, so the candidate knows
       who they are writing to. The apply action itself lives in the hero. -->
  <BaseCard v-if="recruiters.length">
    <template #content>
      <p class="mb-4 border-b border-primary-500 pb-2 text-lg font-medium">{{ $t('global.jobAd.yourContact') }}</p>
      <div class="flex flex-col gap-4">
        <div v-for="(rec, indx) in recruiters" :key="indx.toString()" class="flex items-center gap-3">
          <img
            alt="rec-pic"
            class="h-12 w-12 shrink-0 rounded-full object-cover"
            :src="rec.recruiterProfilePic || defaultPic"
          />
          <div class="min-w-0 flex-1">
            <p class="truncate font-medium">{{ rec.recFirstName }} {{ rec.recLastName }}</p>
            <p class="text-sm text-gray-400">{{ $t('global.jobAd.recruiter') }}</p>
          </div>
          <a
            v-if="rec.recruiterEmail"
            :href="`mailto:${rec.recruiterEmail}`"
            :title="rec.recruiterEmail"
            class="shrink-0"
          >
            <i class="iconify text-secondary-500 prime-envelope" />
          </a>
        </div>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { JobAdDetail } from '~/ts/types/job.types'
import defaultPic from '~/assets/images/user/default-pic.png'

const props = defineProps<{
  job: JobAdDetail['JobAd'][0]
}>()

const recruiters = computed(() => props.job.recruitersList ?? [])
</script>
