export const closeupRepository = ({ $apiV1, $apiV2 } = useNuxtApp()) => ({
  deletePdf() {
    return $apiV2({
      method: 'POST',
      url: '/closeup/candidate/delete',
    })
  },
  uploadPdf(data: Record<string, any>) {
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
