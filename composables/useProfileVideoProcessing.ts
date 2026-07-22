// After the candidate finishes their profile video, post-production runs on the
// backend. Instead of blocking them behind a loader, the profile shows a
// "processing" state on the video while they keep using the platform.
//
// The window is a hardcoded duration, NOT driven by `mergeStatus`: that field
// only reports `"processing"` on staging — production never sends it — so it
// cannot be used to detect completion. We simply assume the backend needs
// `PROFILE_VIDEO_PROCESSING_WINDOW`, then refresh the profile once.

export const useProfileVideoProcessing = () => {
  const profileVideoStore = useProfileVideoStore()
  const { profileVideoProcessingUntil } = storeToRefs(profileVideoStore)
  const { clearProfileVideoProcessing } = profileVideoStore

  const { getDetails } = useCandidateStore()

  // Ticks while processing so the window expires on its own. The deadline is an
  // absolute timestamp rather than a countdown, so background-tab throttling or
  // a sleeping machine can't skew it — the next tick reads the real clock.
  const now = ref(Date.now())
  const { pause: stopClock, resume: startClock } = useIntervalFn(() => (now.value = Date.now()), 1_000, {
    immediate: false,
  })

  const isProcessing = computed(() => now.value < profileVideoProcessingUntil.value)

  watch(
    isProcessing,
    processing => {
      if (processing) {
        startClock()
        return
      }
      stopClock()
      // A window was pending and has now elapsed — this also covers it elapsing
      // while the user was on another page. One refresh pulls in the merged
      // video. We deliberately do NOT poll during the window: nothing reveals
      // the video early, so repeated refreshes would buy nothing while risking
      // a stale response clobbering `candidateDetails` mid-edit (e.g. right
      // after a profile-picture upload writes the new `cProfilePic`).
      if (!profileVideoProcessingUntil.value) return
      clearProfileVideoProcessing()
      getDetails({ disableLoader: true })
    },
    { immediate: true },
  )

  onScopeDispose(stopClock)

  return { isProcessing }
}
