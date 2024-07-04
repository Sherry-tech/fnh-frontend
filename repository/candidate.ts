import type { CandidateDetailsResponse, CandidateInfoResponse } from "~/ts/types/candidate.types"

const basePath = '/profile/candidate'
const lsKey = '_verificationToken'

export const candidateRepository = ({ $apiV1 } = useNuxtApp()) => ({
	getInfo() {
		const credentials = localStorage.getItem(lsKey)
		return $apiV1<CandidateInfoResponse>({
			method: 'GET',
			url: `${basePath}/candidateinfo`,
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${credentials}`,
			}
		})
	},
	getDetails() {
		const credentials = localStorage.getItem(lsKey)
		return $apiV1<CandidateDetailsResponse>({
			method: 'GET',
			url: `${basePath}/candidatedetails`,
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${credentials}`,
			}
		})
	}
})