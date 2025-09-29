import type {
  PFlist,
  reorderPayload,
  updatePayload,
  getNewStatusCandidatePayload,
  markSeenPayload,
  sendFilesPayload,
  updateStatusPayload,
  deleteDocPayload,
} from '~/ts/types/progressflow.types'

export const PFRepository = ({ $api, $apiV1 } = useNuxtApp()) => ({
  // Existing methods
  getList: () => $api.get<PFlist>('/pf/list'),
  reorder: (payload: reorderPayload) => $api.post('/pf/reorder', payload),
  update: (payload: updatePayload) => $api.post('/pf/update', payload),
  create: (payload: { pfTitle: string }) => $api.post('/pf/create', payload),

  // New methods from user
  uploadFile: (data: FormData) =>
    $apiV1.post('/profile/candidate/pf/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getNewStatusCandidate: (data: getNewStatusCandidatePayload) => {
    const params = new URLSearchParams()
    params.append('count', String(data.count))
    params.append('page', String(data.page))
    if (data.textSearch) {
      params.append('candidateEmail', data.textSearch)
    }
    return $api.get(`/pf/candidate/list?${params.toString()}`)
  },
  markSeen: (data: markSeenPayload) => $api.post('/pf/seen', data),
  sendFiles: (data: sendFilesPayload) => $api.post('/pf/email/attachment', data),
  updateStatus: (data: updateStatusPayload) => $api.post('/pf/status/update', data),
  deleteDoc: (data: deleteDocPayload) => $apiV1.post('/profile/candidate/pf/delete', data),
})
