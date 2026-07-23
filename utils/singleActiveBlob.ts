// Keeps at most ONE object URL alive across every caller. Video players that
// download a whole file to play it (see `useIosVideoRepair`) would otherwise
// retain a blob per instance — measured payloads run 1–19 MB each, so a
// recruiter working down a candidate list exhausts mobile Safari, which kills
// the tab rather than degrading.
let releaseActive: (() => void) | null = null

// Call right before creating a new object URL: drops whatever was held before.
export const claimActiveBlob = (release: () => void) => {
  if (releaseActive && releaseActive !== release) releaseActive()
  releaseActive = release
}

// Call from the owner's own release path so it stops being the active holder.
export const disownActiveBlob = (release: () => void) => {
  if (releaseActive === release) releaseActive = null
}
