<template>
  <CandidateDashboardProfileInfo :isEditable="true" :candidateDetails="candidate" :selected-question="selectedQuestion">
    <template #nameLink>
      <div @click="handleNavigateToCandidateProfile" class="mb-2 cursor-pointer text-left text-2xl hover:underline xl:text-3xl">
        {{ candidate?.userFirstName }} {{ candidate?.userLastName }}
      </div>
    </template>
    <template #rating>
      <BaseRating :key="candidate.rating" :value="candidate.rating" :stars="5" readonly />
    </template>
    <template #actions>
      <!-- Six actions, several of them destructive, sat shoulder to shoulder in one strip that was
           hard to aim at — keep them a comfortable click apart. -->
      <div class="mb-2 flex items-center justify-end gap-3 md:absolute md:right-9 md:mb-0 xl:gap-4">
        <BaseIcon
          v-tooltip.top="'Share'"
          class="cursor-pointer text-xl prime-share-alt xl:text-2xl"
          @click="shareCandidate = true"
        />
        <BaseIcon
          v-tooltip.top="downloadVideoTooltip"
          class="text-xl xl:text-2xl"
          :class="[
            isDownloadingVideo ? 'animate-spin prime-spinner' : 'prime-download',
            canDownloadVideo ? 'cursor-pointer' : 'cursor-default bg-slate-400',
          ]"
          @click="handleDownloadVideo"
        />
        <BaseIcon
          v-tooltip.top="'View Close-up'"
          v-if="candidate.canInfo && (candidate.canInfo[0] as any).closeUpConnected"
          class="cursor-pointer text-xl prime-file xl:text-2xl"
          @click="navigateTo(`/closeup/${candidate._id?.$oid}`, { open: { target: '_blank' } })"
        />
        <BaseIcon
          v-tooltip.top="'Add Note'"
          class="cursor-pointer text-xl prime-pencil xl:text-2xl"
          :class="{ 'bg-secondary-500': notesMode }"
          @click="notesMode = !notesMode"
        />
        <!-- <img src="/candidateManagement/ai-2.png" class="max-w-[25px]" /> -->
        <BaseIcon
          v-tooltip.top="hidePrecire ? 'Analysis is only available for Jobcode products' : 'Analysis'"
          class="text-xl prime-chart-bar xl:text-2xl"
          :class="[hidePrecire ? 'cursor-default bg-slate-400' : 'cursor-pointer', { 'bg-secondary-500': precireMode }]"
          @click="!hidePrecire ? (precireMode = !precireMode) : null"
        />
        <BaseIcon
          v-tooltip.top="'Delete'"
          class="cursor-pointer text-xl prime-trash xl:text-2xl"
          @click="handleDelete"
        />
      </div>
    </template>
    <template #date>
      <h1 class="absolute bottom-0 right-9 text-surface-500">
        {{ $dayjs(candidate.appliedDate).format('YYYY-MM-DD') }}
      </h1>
    </template>
    <template #CMStatus>
      <div
        ref="statusBadge"
        class="absolute right-0 top-0 z-10 flex h-full w-8 cursor-pointer select-none items-center justify-center rounded-l-xl text-base font-bold tracking-wide text-white shadow-md transition-colors duration-200"
        :class="badgeBgColor"
        style="writing-mode: vertical-rl; transform: rotate(180deg)"
        @click="togglePopover"
      >
        {{ badgeText }}
        <BaseIcon
          class="text-xl text-white"
          :class="{ 'prime prime-angle-left': showPopover, 'prime prime-angle-right': !showPopover }"
        />
      </div>
      <transition name="fade">
        <div
          v-if="showPopover"
          ref="popoverContainer"
          class="animate-fade-in absolute bottom-0 right-8 top-0 z-20 flex w-40 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-lg"
          @click.stop
        >
          <ul class="w-full">
            <li
              v-for="status in statusExtended"
              :key="status.status_id"
              class="cursor-pointer bg-transparent py-2 hover:text-white"
              :class="{
                'hover:bg-primary-500': status.bg === 'bg-primary-500',
                'hover:bg-secondary-500': status.bg === 'bg-secondary-500',
                'hover:bg-red-500': status.bg === 'bg-red-500',
                'hover:bg-green-500': status.bg === 'bg-green-500',
              }"
              @click="selectStatus(status)"
            >
              <div class="text-center">{{ status.en_status }}</div>
            </li>
          </ul>
        </div>
      </transition>
    </template>
  </CandidateDashboardProfileInfo>

  <!-- AI Evaluation (render only when evalData is provided) -->
  <div
    v-if="evalData && !notesMode && !hideEvalBlock"
    class="relative mx-6 my-4 rounded-2xl border-2 border-secondary-300 bg-gradient-to-b from-secondary-50 to-white p-6 pt-12"
  >
    <!-- Match badge (based on overall score) -->
    <div
      v-if="matchLabel"
      class="absolute -top-6 left-1/2 z-10 -translate-x-1/2 select-none rounded-full bg-secondary-600 px-5 py-3 text-center text-xl font-extrabold uppercase tracking-wide text-white shadow-lg"
    >
      {{ matchLabel }}
    </div>

    <div class="mb-6 text-2xl font-semibold text-secondary-600">{{ $t('candidateManagement.aiEvaluation') }}</div>

    <!-- Spread the four scores across the full width instead of clustering them left -->
    <div class="grid grid-cols-2 gap-6 sm:grid-cols-4">
      <div>
        <div class="text-xs font-semibold uppercase tracking-wider text-surface-500">
          {{ $t('candidateManagement.relevance') }}
        </div>
        <div class="text-2xl font-semibold text-secondary-600">
          {{ formatPercent(evalData?.scores?.relevance) }}
        </div>
      </div>
      <div>
        <div class="text-xs font-semibold uppercase tracking-wider text-surface-500">
          {{ $t('candidateManagement.experience') }}
        </div>
        <div class="text-2xl font-semibold text-secondary-600">
          {{ formatPercent(evalData?.scores?.experience) }}
        </div>
      </div>
      <div>
        <div class="text-xs font-semibold uppercase tracking-wider text-surface-500">
          {{ $t('candidateManagement.skillsMatch') }}
        </div>
        <div class="text-2xl font-semibold text-secondary-600">
          {{ formatPercent(evalData?.scores?.skills_match) }}
        </div>
      </div>
      <div>
        <div class="text-xs font-semibold uppercase tracking-wider text-surface-500">
          {{ $t('candidateManagement.overallScore') }}
        </div>
        <div class="text-2xl font-semibold text-secondary-600">{{ formatPercent(evalData?.scores?.overall) }}</div>
      </div>
    </div>

    <p v-if="translatedSummary" class="mt-6 leading-relaxed text-surface-500">
      {{ translatedSummary }}
    </p>
  </div>

  <template v-if="precireMode">
    <!-- Candidates with no analysis record get the sample set (see fullPrecireData) -->
    <div class="px-6 pb-4">
      <PrecireAnalysis
        v-model:show-full-data="showFullPrecireData"
        :chart-data="precireData"
        category=""
        :optimal-values="precireOptimalValues"
        full-width
      />
    </div>
  </template>

  <template v-if="notesMode">
    <RecruiterCMNote
      v-for="(comment, indx) in candidate.comments.comments"
      :key="comment._id?.$oid || comment.id"
      :image="comment.recruiterInfo[0]?.recInfo[0]?.profilePic || '/user/default-pic.png'"
      :name="`${comment.recruiterInfo[0]?.firstName} ${comment.recruiterInfo[0]?.lastName}`"
      :date="comment.dateTime.$date || comment.dateTime"
      :rating="comment.rating"
      :note="comment.comments"
      :edit="indx === candidate.comments.comments.length - 1"
      :id="comment._id?.$oid || comment.id"
      :bookingId="`${query.bookingId as string}`"
      :candidateEmail="candidate.userEmail!"
    />
    <div class="mt-4 px-6">
      <BaseTextarea
        v-model="note"
        name="rating-note"
        :placeholder="$t('candidateManagement.addNote')"
        class="mb-2 w-full"
        rows="4"
      />
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-500">{{ $t('candidateManagement.ratings') }}</span>
          <BaseRating v-model="rating" :stars="5" />
        </div>
        <div class="flex">
          <BaseButton size="small" class="mr-2" :label="$t('global.general.cancel')" @click="notesMode = !notesMode" />
          <BaseButton
            size="small"
            :loading="isSaving"
            @click="handleSave"
            :disabled="!note.trim()"
            severity="secondary"
            :label="$t('global.general.save')"
          />
        </div>
      </div>
    </div>
  </template>
  <BaseDivider class="px-6" />
  <BaseDialog
    v-model:visible="isModalVisible"
    dismissableMask
    :style="{ width: '50vw' }"
    :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
    :header="false"
    :modal="true"
    :closable="false"
  >
    <div class="flex flex-col items-center p-5 text-center">
      <h2 class="mb-2 text-2xl font-bold">Invitation note</h2>
      <p class="mb-6 text-gray-600">
        This candidate is not registered with your company. Invite the candidate to your company. Additional candidate
        mail address required.
      </p>
      <BaseButton label="OK" severity="secondary" @click="isModalVisible = false" />
    </div>
  </BaseDialog>
  <RecruiterCMShare :visible="shareCandidate" @close="shareCandidate = false" />
  <RecruiterStatusMailDialog
    :visible="mailReview !== null"
    :statusLabel="mailReview?.statusLabel ?? ''"
    :request="mailReview?.request ?? null"
    @send="finishMailReview"
    @cancel="finishMailReview(null)"
  />
</template>

<script setup lang="ts">
import type { CandidateDetailsResponse } from '~/ts/types/candidate.types'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { CandidateEvaluation } from '~/ts/types/jobcode.types'
import type { ConfirmResponse } from '~/ts/types/general.types'
import type { StatusMailChoice, StatusMailPreviewPayload } from '~/ts/types/candidateManagement.types'

const props = defineProps<{
  candidateDetails: Partial<CandidateDetailsResponse> & Record<string, any>
  companyId: string
  bookingId: string
  jobcodeId: string
  jobadId: string
  evalData?: CandidateEvaluation
  selectedQuestion: number
  hideEvalBlock?: boolean
}>()

const candidate = computed(() => props.candidateDetails)

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside)
  const status = statusExtended.value.find(ele => ele.status_id === candidate.value.appliedListItem.canStatus)
  setStatus(status!)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside)
})
const notesMode = ref<boolean>(false)
const precireMode = ref<boolean>(false)
const showFullPrecireData = ref<boolean>(false)
const note = ref<string>('')
const rating = ref<number>(0)
const { query } = useRoute()
const isModalVisible = ref<boolean>(false)
const statusBadge = ref<HTMLElement | null>(null)
const popoverContainer = ref<HTMLElement | null>(null)
const showPopover = ref(false)
const recruiterStore = useRecruiterStore()
const { t } = useI18n()
const { confirm } = useConfirm()
const { precireOptimal } = storeToRefs(useJobcodeStore())
const { recruiterInfo, isCI } = storeToRefs(recruiterStore)
const candidateManagementStore = useCandidateManagementStore()
const { candidateStatuses } = storeToRefs(candidateManagementStore)
const shareCandidate = ref<boolean>(false)

const formatPercent = (val?: number) => (typeof val === 'number' && Number.isFinite(val) ? `${Math.round(val)}%` : '-')

const overallScore = computed(() => props.evalData?.scores?.overall)

type MatchTier = 'best' | 'good' | 'potential' | 'unknown'
const matchTier = computed<MatchTier>(() => {
  const score = overallScore.value
  if (typeof score !== 'number' || !Number.isFinite(score)) return 'unknown'
  if (score > 85) return 'best'
  if (score >= 65) return 'good'
  return 'potential'
})

const matchLabel = computed(() => {
  if (matchTier.value === 'best') return t('candidateManagement.matchBest')
  if (matchTier.value === 'good') return t('candidateManagement.matchGood')
  if (matchTier.value === 'potential') return t('candidateManagement.matchPotential')
  return ''
})

// The summary is AI-generated English stored on the jobcode — machine translate
// it for de/es instead of leaving an English paragraph in a localized page.
const translatedSummary = useTranslatedText(() => props.evalData?.summary)

const statusColors = {
  New: 'bg-primary-500',
  'In Review': 'bg-primary-500',
  Interview: 'bg-secondary-500',
  Accepted: 'bg-green-500',
  Denied: 'bg-red-500',
}

const statusExtended = computed(() => {
  const statusList = candidateStatuses.value

  return statusList
    .filter(status => status.en_status !== 'Declined')
    .map(status => {
      return {
        ...status,
        en_status: t(`candidateManagement.${status.en_status === 'Screening' ? 'In Review' : status.en_status}`),
        bg:
          statusColors[
            status.en_status === 'Screening' ? 'In Review' : (status.en_status as keyof typeof statusColors)
          ] || 'bg-primary-500',
      }
    })
})

const badgeText = ref('Denied')
const badgeBgColor = ref('bg-red-500')
const isSaving = ref(false)
const { showSuccess, showError } = useMetruToast()
const route = useRoute()
function togglePopover(event: MouseEvent) {
  showPopover.value = !showPopover.value
}

const handleNavigateToCandidateProfile = () => {
  if (isCI.value) {
    if ((candidate.value.canInfo![0] as any).companyId !== recruiterInfo.value?.corporateInfo.companyId) {
      isModalVisible.value = true
      return
    }
  }

  navigateTo({
    name: 'candidate-profile-id',
    params: { id: candidate.value._id?.$oid! },
    query: { fromCM: 'true', ...route.query, email: candidate.value.userEmail },
  })
}

const handleDelete = async () => {
  const response = await confirm({
    title: 'Delete application',
    message: 'Do you want to delete the application?',
  })
  if (response.rejected) return
  await candidateManagementStore.deleteApplicant(parseInt(query.bookingId as string), candidate.value.userEmail!)
  showSuccess({ message: 'Applicant deleted successfully' })
  candidateManagementStore.removeApplicant(candidate.value.userEmail!)
}

// Mirrors the src <ProfileVideoPlayer> is handed in CandidateDashboardProfileInfo:
// a selected question resolves to that answer, "Full interview" (question 0) to
// the merged recording stored on the application.
const videoSrc = computed<string>(
  () =>
    (props.selectedQuestion
      ? candidate.value?.answers?.[props.selectedQuestion]?.videoFile
      : candidate.value?.cProfileVideo) || '',
)

const isDownloadingVideo = ref<boolean>(false)
const canDownloadVideo = computed(() => !!videoSrc.value && !isDownloadingVideo.value)

const downloadVideoTooltip = computed(() => {
  if (isDownloadingVideo.value) return t('candidateManagement.downloadingVideo')
  if (!videoSrc.value) return t('candidateManagement.noVideoToDownload')
  return t('candidateManagement.downloadVideo')
})

const videoFileName = computed(() => {
  const slug = (value: string) => value.replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '')
  const name = slug(`${candidate.value?.userFirstName || ''} ${candidate.value?.userLastName || ''}`) || 'candidate'
  return `${name}_${props.selectedQuestion ? `question_${props.selectedQuestion}` : 'interview'}.mp4`
})

const handleDownloadVideo = async () => {
  if (!canDownloadVideo.value) return
  isDownloadingVideo.value = true
  let objectUrl = ''
  try {
    // Same CORS fetch `useIosVideoRepair` already runs against these S3/CloudFront
    // files. It has to go through a blob: a cross-origin <a download> is ignored
    // by the browser and would navigate the tab to the video instead of saving it.
    // The stored answer is already an H.264 mp4 at the resolution it was recorded
    // in, so it is copied byte for byte — re-encoding here could only lose quality.
    const response = await fetch(videoSrc.value, { mode: 'cors', credentials: 'omit' })
    if (!response.ok) throw new Error(`Video download failed with ${response.status}`)
    const blob = await response.blob()
    // Some of these objects come back as application/octet-stream; label the copy
    // so the saved file opens in a video player rather than as an unknown binary.
    objectUrl = URL.createObjectURL(new Blob([blob], { type: 'video/mp4' }))
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = videoFileName.value
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showSuccess({ message: t('candidateManagement.videoDownloaded') })
  } catch (e) {
    console.error(e)
    showError({ message: t('candidateManagement.videoDownloadFailed') })
  } finally {
    // Safari still reads the blob after click() returns, so hold the URL for a
    // moment instead of revoking it synchronously.
    if (objectUrl) setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000)
    isDownloadingVideo.value = false
  }
}

const dummyPrecire = useDummyPrecire()

const fullPrecireData = computed(() => {
  const result = props.candidateDetails.precireData?.[0]?.precireResult ?? []
  // No analysis on record — resolve the sample set here rather than letting
  // PrecireAnalysis do it, so the slice below still trims it to 5 traits and
  // "Show full data" keeps toggling between the summary and the full chart.
  return result.length ? result : dummyPrecire
})

const precireData = computed(() => {
  if (showFullPrecireData.value) {
    return fullPrecireData.value
  }
  return fullPrecireData.value.slice(0, 5)
})

// Available on every Jobcode booking (Pro and standard). JobAd bookings have no
// video interview, so there is nothing to analyse.
const hidePrecire = computed(() => {
  const id = props.jobcodeId
  return !id || id === 'null' || id === 'undefined'
})

// The job's AI-generated optimal values (jobcodeStore.fetchPrecireOptimal). They belong to the job,
// so every candidate's chart gets the same ones — including the sample chart shown to candidates
// without an analysis (product decision). Without them the chart shows plain High/Medium/Low.
const precireOptimalValues = computed(() => precireOptimal.value?.[String(props.bookingId)])

const handleSave = async () => {
  // Only the note text is required. `rating` stays 0 when the recruiter did not
  // pick any stars, and the whole chain treats 0 as "unrated": RecruiterCMNote
  // hides the stars, and both `mapAppliedList` and `deleteComment` fold ratings
  // together with Math.max, so an unrated note cannot pull the headline down.
  if (!note.value.trim()) return
  isSaving.value = true
  try {
    const applied = candidate.value.appliedListItem
    const payload: any = {
      bookingId: props.bookingId ?? '',
      companyId: props.companyId ?? '',
      recruiterEmail: recruiterInfo.value?.email ?? '',
      rating: rating.value,
      comments: note.value,
      candidateEmail: candidate.value.userEmail ?? '',
      productType: props.jobadId === 'undefined' || props.jobadId === 'null' ? 'jobcode' : 'jobad', // fallback, adjust if needed
    }
    if (props.jobcodeId !== 'undefined' && props.jobcodeId !== 'null') {
      payload.jobCodeId = props.jobcodeId
      payload.id = props.jobcodeId
    }

    if (props.jobadId !== 'null' && props.jobadId !== 'undefined') {
      payload.jobAdId = props.jobadId
    }
    await candidateManagementStore.sendComment(payload)
    showSuccess({ message: t('candidateManagement.noteAdded') })
    // Optionally, clear the form or refresh comments here
    note.value = ''
    rating.value = 0
    // Optionally, emit an event or show a success message
  } catch (e) {
    // Optionally, show error
    isSaving.value = false
    console.error(e)
  } finally {
    isSaving.value = false
  }
}

// Statuses that can email the candidate (In Review, Interview, Accepted, Denied).
// Must match the backend's list (Backend/candidateManagement status-mail template).
const NOTIFY_STATUS_IDS = [1, 2, 3, 4]

// The status-mail review dialog: open while `mailReview` is set; `finishMailReview`
// settles the promise `reviewStatusMail` returned (null = cancelled).
const mailReview = ref<{
  statusLabel: string
  request: StatusMailPreviewPayload
  resolve: (mail: StatusMailChoice | null) => void
} | null>(null)

function reviewStatusMail(statusLabel: string, request: StatusMailPreviewPayload) {
  mailReview.value?.resolve(null)
  return new Promise<StatusMailChoice | null>(resolve => {
    mailReview.value = { statusLabel, request, resolve }
  })
}

function finishMailReview(mail: StatusMailChoice | null) {
  const review = mailReview.value
  mailReview.value = null
  review?.resolve(mail)
}

async function selectStatus(status: (typeof statusExtended.value)[0]) {
  showPopover.value = false
  if (status.status_id === candidate.value.appliedListItem?.canStatus) return

  const target = {
    bookingId: props.bookingId,
    canStatus: status.status_id,
    candidateEmail: candidate.value.userEmail!,
  }
  let mail: StatusMailChoice | null = null
  if (NOTIFY_STATUS_IDS.includes(status.status_id)) {
    type StatusChoice = 'updateOnly' | 'updateAndNotify'
    const response = (await confirm({
      type: 'info',
      title: t('candidateManagement.statusConfirmTitle', { status: status.en_status }),
      message: t('candidateManagement.statusConfirmMessage'),
      buttons: [
        { label: t('candidateManagement.statusCancel'), severity: 'secondary', responseType: 'rejected' },
        { label: t('candidateManagement.statusUpdateOnly'), severity: 'secondary', responseType: 'updateOnly' },
        { label: t('candidateManagement.statusUpdateAndNotify'), severity: 'primary', responseType: 'updateAndNotify' },
      ],
    })) as ConfirmResponse<StatusChoice>
    if (!response.updateOnly && !response.updateAndNotify) return
    if (response.updateAndNotify) {
      // The recruiter reviews (and may edit) the email first; cancelling changes nothing.
      mail = await reviewStatusMail(status.en_status, target)
      if (!mail) return
    }
  }

  const previousText = badgeText.value
  const previousBg = badgeBgColor.value
  setStatus(status)
  try {
    await candidateManagementStore.setStatus({
      ...target,
      notifyCandidate: !!mail,
      ...(mail && { mailSubject: mail.subject, mailBody: mail.body, mailLanguage: mail.language }),
    })
    candidateManagementStore.updateStatus(candidate.value.userEmail!, status.status_id)
    showSuccess({
      message: t(mail ? 'candidateManagement.statusUpdatedNotified' : 'candidateManagement.statusUpdated'),
    })
  } catch (e) {
    badgeText.value = previousText
    badgeBgColor.value = previousBg
    console.error(e)
  }
}

const setStatus = (status: (typeof statusExtended.value)[0]) => {
  badgeText.value = status.en_status
  badgeBgColor.value = status.bg
}

function handleClickOutside(event: MouseEvent) {
  if (
    showPopover.value &&
    popoverContainer.value &&
    !popoverContainer.value.contains(event.target as Node) &&
    statusBadge.value &&
    !statusBadge.value.contains(event.target as Node)
  ) {
    showPopover.value = false
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.fade-enter-to,
.fade-leave-from {
  opacity: 1;
}
</style>
