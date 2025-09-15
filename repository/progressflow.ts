import type { PFlist, reorderPayload, updatePayload } from '~/ts/types/progressflow.types'

export const PFRepository = ({ $api } = useNuxtApp()) => ({
  getList: () => $api.get<PFlist>('/pf/list'),
  reorder: (payload: reorderPayload) => $api.post('/pf/reorder', payload),
  update: (payload: updatePayload) => $api.post('/pf/update', payload),
  create: (payload: { pfTitle: string }) => $api.post('/pf/create', payload),
})
