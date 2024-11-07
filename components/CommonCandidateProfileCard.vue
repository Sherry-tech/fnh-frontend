<template>
  <BaseSection>
    <div class="flex flex-col gap-6 lg:flex-row">
      <ProfileVideoPlayer
        :poster="candidateDetails?.candidate?.[0].canInfo?.[0].cProfilePic"
        :src="candidateDetails?.video_path"
        class="mx-auto aspect-square max-w-72"
      />
      <div class="w-full">
        <div v-if="candidateDetails" class="relative">
          <div v-if="detailVisible" class="absolute right-0">
            <BaseIcon class="mr-2 cursor-pointer text-2xl prime-arrow-left" @click="hideDetail" />
          </div>
          <h1 class="mb-2 text-left text-3xl cursor-pointer hover:text-primary-500" @click="showDetail">
            {{ candidateDetails?.candidate?.[0].firstName }} {{ candidateDetails?.candidate?.[0].lastName }}
          </h1>

          <BaseDivider class="before:border-primary-500" />
          <div class="flex flex-col md:flex-row">
            <div class="w-full md:w-1/2">
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-home" />
                {{ candidateDetails?.candidate?.[0].canInfo?.[0].cAddress || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-envelope" />{{
                  candidateDetails?.candidateEmail
                }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-phone" />{{ candidateDetails?.candidate?.[0].canInfo?.[0].cTelephone || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-calendar" />
                {{
                  candidateDetails?.candidateDOB ? $dayjs(candidateDetails?.candidateDOB).format('YYYY-MM-DD') : '---'
                }}
              </h1>
            </div>
            <div class="w-full md:w-1/2">
              <!-- <template v-if="candidateDetails?.profession">
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-briefcase" /> {{ $t(candidateDetails?.profession || '---') }}
                </h1>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-building" /> {{ candidateDetails?.company || '---' }}
                </h1>
              </template> -->
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-graduation-cap" />
                  {{ $t(candidateDetails?.candidate?.[0].canInfo?.[0].interCourseofStudies || '---') }}
                </h1>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-building-columns" /> {{ candidateDetails?.candidate?.[0].canInfo?.[0].universityName || '---' }}
                </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 ph-certificate" /> {{ $t(candidateDetails?.candidate?.[0].canInfo?.[0].interHigestGraduation || '---') }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-flag" /> {{ $t(candidateDetails?.candidate?.[0].canInfo?.[0].candidateNationality || '---') }}
              </h1>
            </div>
          </div>
        </div>
      </div>
    </div>
  </BaseSection>
</template>
<script setup lang="ts">
import type { SharedCandidateDetail } from '~/ts/types/candidateManagement.types'

defineProps<{
  candidateDetails: SharedCandidateDetail
  detailVisible?: boolean
}>()

const emit = defineEmits<{
  showDetail: [value: boolean],
  hideDetail: [value: boolean],
}>()

const showDetail = () => {
  emit('showDetail', true)
}

const hideDetail = () => {
  emit('hideDetail', true)
}
</script>
