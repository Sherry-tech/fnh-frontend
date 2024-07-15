import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'

export const getPosterUrl = (job: SearchResult | AppliedJob) => {
  if (job.thumbNailLink.length) return job.thumbNailLink
	// TODO - uncomment this if companyImageGallery is a possible image for a poster
  // if (job.Company[0].companyImageGallery.length) {
  // 	const validImage = findValidImageURL(job.Company[0].companyImageGallery)
  // 	if (validImage?.length) return validImage
  // }
  if (job.previewImages.length) {
    const validImage = findValidImageURL(job.previewImages)
    if (validImage?.length) return validImage
  }
  return weAreHiringImg
}