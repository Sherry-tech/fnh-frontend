<template>
  <BaseSection>
    <div class="flex flex-col gap-6 lg:flex-row">
      <BaseSkeleton v-if="!candidateDetails" class="mx-auto min-h-72 min-w-72 max-w-72" />
      <!-- Post-production runs on the backend; keep the spot warm instead of
           blocking the user, the finished video swaps in on its own. -->
      <div
        v-else-if="isVideoProcessing"
        class="mx-auto flex aspect-square w-full max-w-72 flex-col items-center justify-center gap-3 rounded-lg border border-surface-200 bg-surface-50 px-4 text-center"
      >
        <BaseProgressSpinner style="width: 2.5rem; height: 2.5rem" strokeWidth="4" />
        <p class="text-sm font-semibold text-surface-700">
          {{ $t('candidate.dashboard.profile.videoProcessing') }}
        </p>
        <p class="text-xs text-surface-500">
          {{ $t('candidate.dashboard.profile.videoProcessingHint') }}
        </p>
      </div>
      <ProfileVideoPlayer
        v-else
        :poster="candidateDetails?.cProfilePic"
        :poster-src="answerStillSrc"
        :src="
          selectedQuestion ? candidateDetails?.answers?.[selectedQuestion]?.videoFile : candidateDetails?.cProfileVideo
        "
        class="mx-auto aspect-square max-w-72"
      />
      <div class="w-full">
        <BaseSkeleton v-if="!candidateDetails" class="min-h-72 w-full" />
        <div v-else-if="candidateDetails" class="relative h-full">
          <slot name="actions" :toggleVisible="toggleVisible" :edit="edit" v-if="$slots.actions" />
          <slot name="date" />
          <slot name="CMStatus" v-if="$slots.actions" />
          <div v-if="params.fromRS || params.fromCM" class="absolute right-0">
            <BaseIcon
              class="cursor-pointer text-2xl prime-arrow-left"
              @click="$router.back()"
              v-tooltip.top="
                params.fromRS
                  ? $t('global.general.backToRecruitingSearch')
                  : $t('global.general.backToCandidateManagement')
              "
            />
          </div>
          <div class="flex flex-col items-start justify-start gap-2 xl:flex-row xl:items-center">
            <slot v-if="$slots.nameLink" name="nameLink" />
            <h1 v-else class="text-left text-2xl xl:text-3xl">
              {{ candidateDetails?.userFirstName }} {{ candidateDetails?.userLastName }}
              <slot name="internalRef" />
            </h1>
            <slot name="rating" />
          </div>
          <h1 class="text-left text-xl text-surface-500">
            {{ $t(candidateDetails?.preferdTypeOfHiring || '-') }} - {{ $t(candidateDetails?.careerStage || '-') }}
          </h1>
          <BaseDivider class="before:border-primary-500" />
          <div class="flex flex-col md:flex-row">
            <div class="w-full md:w-1/2">
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-home" />
                <span class="line-clamp-2">{{ candidateDetails?.cAddress || '---' }}</span>
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-envelope" />{{
                  candidateDetails?.userEmail || candidateDetails?.canInfo![0]?.email
                }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-phone" />{{ candidateDetails?.cTelephone || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-calendar" />
                {{
                  candidateDetails?.candidateDOB ? $dayjs(candidateDetails?.candidateDOB).format('YYYY-MM-DD') : '---'
                }}
              </h1>
            </div>
            <div class="w-full md:w-1/2">
              <template v-if="isProfessional">
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-briefcase" /> {{ $t(candidateDetails?.profession || '---') }}
                </h1>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-building" /> {{ candidateDetails?.company || '---' }}
                </h1>
              </template>
              <template v-else>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-graduation-cap" />
                  {{ $t(candidateDetails?.interCourseofStudies || '---') }}
                </h1>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-building-columns" /> {{ candidateDetails?.universityName || '---' }}
                </h1>
              </template>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 ph-certificate" /> {{ $t(candidateDetails?.interHigestGraduation || '---') }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-flag" /> {{ $t(candidateDetails?.candidateNationality || '---') }}
              </h1>
            </div>
          </div>
        </div>
      </div>
    </div>
    <BaseDialog
      v-model:visible="visible"
      :header="$t('candidate.dashboard.profile.share')"
      class="w-screen max-w-[700px] md:w-3/5"
    >
      <div class="text-center md:text-left">
        <div class="mb-4">
          <p class="mb-2 text-lg font-semibold text-surface-700">
            {{ $t('candidate.dashboard.profile.shareTitle') }}
          </p>
          <div class="flex flex-col items-center gap-4 md:flex-row">
            <NuxtLink
              class="text-wrap break-all text-base text-secondary-500"
              external
              target="_blank"
              :to="publicUrl"
              >{{ publicUrl }}</NuxtLink
            >
            <BaseButton
              :icon="copied ? 'iconify prime-check' : 'iconify prime-copy'"
              :label="$t(copied ? $t('global.buttons.copied') : $t('global.buttons.copy'))"
              severity="secondary"
              @click="copy(publicUrl)"
            />
          </div>
        </div>

        <div>
          <p class="mb-2 text-lg font-semibold text-surface-700">
            {{ $t('candidate.dashboard.profile.shareToggleText') }}
          </p>
          <BaseToggleSwitch v-model="sharingEnabled" />
        </div>
      </div>
      <template #footer>
        <BaseButton class="w-28" :label="$t('global.buttons.cancel')" @click="toggleVisible(false)" />
        <BaseButton class="w-28" :label="$t('global.buttons.save')" severity="secondary" @click="handleSave" />
      </template>
    </BaseDialog>
  </BaseSection>
</template>
<script setup lang="ts">
import type { CandidateDetailsResponse } from '~/ts/types/candidate.types'

const { updateProfile } = useCandidateStore()
const params = useUrlSearchParams<Record<string, any>>('history', {
  removeFalsyValues: true,
  removeNullishValues: true,
})
const props = defineProps<{
  isEditable: boolean
  candidateDetails?: Partial<CandidateDetailsResponse> & Record<string, any>
  selectedQuestion?: number
  isVideoProcessing?: boolean
}>()

/**
 * Which file the card's idle still comes from when the candidate has no profile picture.
 *
 * The merged interview bound to `src` here is `[question][answer][question][answer]…`
 * (`CandidateVideoAnsCont.mergeVideos`), so its opening frame belongs to the *question* — in
 * merge-video mode the recruiter's own recording, which is why a candidate list ends up showing one
 * identical face on every card. The candidate's first answer is the frame worth showing, and it is
 * already in hand: the CM list carries every answer per candidate.
 *
 * A single answer is bound directly (question picked from the dropdown), and so is a real profile
 * video, so neither needs redirecting — their own first frame is the candidate.
 */
const answerStillSrc = computed(() => {
  if (props.selectedQuestion || props.candidateDetails?.cProfilePic) return undefined
  const answers = props.candidateDetails?.answers
  if (!answers) return undefined
  const firstAnswered = Object.keys(answers)
    .map(Number)
    .filter(questionNo => !Number.isNaN(questionNo))
    .sort((a, b) => a - b)[0]
  return firstAnswered === undefined ? undefined : answers[firstAnswered]?.videoFile || undefined
})

const isProfessional = computed(() => {
  return ['Professional experienced', 'Professional Experienced', 'Expert', 'Job Starter'].includes(
    props.candidateDetails?.careerStage || '',
  )
})

const sharingEnabled = ref<boolean | undefined>(false)
const [visible, toggleVisible] = useToggle()

const publicUrl = computed(
  () => `${window.location.origin}/candidate/profile/${props.candidateDetails?.canInfo![0]?._id?.$oid}`,
)
const { copy, copied } = useClipboard({ source: publicUrl, legacy: true })

const handleSave = async () => {
  if (!props.candidateDetails) return
  await updateProfile({
    careerStage: props.candidateDetails.careerStage!,
    profileSharing: sharingEnabled.value,
    profession: props.candidateDetails.profession,
    company: props.candidateDetails?.company,
    interCourseofStudies: props.candidateDetails?.interCourseofStudies,
    universityName: props.candidateDetails?.universityName,
    interHigestGraduation: props.candidateDetails?.interHigestGraduation,
    preferdTypeOfHiring: props.candidateDetails?.preferdTypeOfHiring,
    candidateDOB: props.candidateDetails?.candidateDOB,
    cAddress: props.candidateDetails?.cAddress,
    cTelephone: props.candidateDetails?.cTelephone,
    candidateNationality: props.candidateDetails?.candidateNationality,
  })
  toggleVisible(false)
}

watch(
  () => props.candidateDetails,
  () => (sharingEnabled.value = props.candidateDetails?.profileSharing),
  { immediate: true },
)

const emit = defineEmits<{
  edit: [value: boolean]
}>()

const edit = () => {
  emit('edit', true)
}
</script>
