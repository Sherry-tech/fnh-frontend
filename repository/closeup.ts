export const closeupRepository = ({ $apiV1, $apiV2 } = useNuxtApp()) => ({
  CUDelete(data: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      data: data,
      url: '/closeup/candidate/delete',
    })
  },
  CUUpload(data: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/candidate/upload',
      data: objectToFormData(data),
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
})
