import type { OpenJobsPayload, OpenJobsResponse } from "~/ts/types/job.types"

export const jobRepository = ({ $apiV2 } = useNuxtApp()) => ({
	getOpenJobs({ count, page }: OpenJobsPayload) {
		const candidateEmail = localStorage.getItem('userEmail')
		return $apiV2<OpenJobsResponse>({
			method: 'GET',
			url: `/jobad/search/app?count=${count}&page=${page}&candidateEmail=${candidateEmail}`,
		})
	}
})