import type { AppliedJob } from '~/ts/types/job.types'

export function isBookmarked(bookmarks: AppliedJob[], jobId: string): boolean {
  return bookmarks.some(bookmark => bookmark._id.$oid === jobId)
}
