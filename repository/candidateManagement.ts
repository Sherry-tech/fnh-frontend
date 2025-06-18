import type { SharedCandidatesResponse } from '~/ts/types/candidateManagement.types'

export const candidateManagementRepository = ({ $apiV2 } = useNuxtApp()) => ({
  getSharedCandidates(email: string, bookingId: string) {
    return $apiV2<SharedCandidatesResponse>({
      method: 'GET',
      url: `/profile/candidate/generateapplicantlink?targetEmail=${email}&bookingId=${bookingId}`,
    })
  },
})
