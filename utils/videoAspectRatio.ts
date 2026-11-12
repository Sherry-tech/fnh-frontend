/**
 * Shape (width / height) of a `<video>` whose metadata has loaded, for sizing its frame to the video instead of
 * letterboxing it. Clamped to 9:16 … 21:9 so an odd file cannot collapse the frame; undefined while unknown.
 */
export const videoAspectRatio = (video: HTMLVideoElement): number | undefined => {
  const { videoWidth, videoHeight } = video
  if (!videoWidth || !videoHeight) return undefined
  return Math.min(21 / 9, Math.max(9 / 16, videoWidth / videoHeight))
}
