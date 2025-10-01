import { isAxiosError } from 'axios'
import { PFRepository } from '~/repository/progressflow'
import type { SearchResult } from '~/ts/types/progressflow.types'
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

export const usePFStore = defineStore('PFStore', () => {
  const {
    getList,
    reorder,
    update,
    create,
    uploadFile,
    getNewStatusCandidate,
    markSeen,
    sendFiles,
    updateStatus,
    deleteDoc,
  } = PFRepository()
  const { showWarning } = useMetruToast()
  const pfList = ref<PFlist>([])
  const pfCandidateActivities = ref<SearchResult | {}>({})
  const recentActivityCount = ref<number>()
  const getPFList = async () => {
    try {
      const res = await getList()
      pfList.value = res.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const reorderPF = async (payload: reorderPayload) => {
    try {
      await reorder(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const updatePF = async (payload: updatePayload) => {
    try {
      await update(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const createPF = async (payload: { pfTitle: string }) => {
    try {
      await create(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const uploadPFFile = async (payload: FormData) => {
    try {
      return await uploadFile(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const getNewStatusCandidatePF = async (payload: getNewStatusCandidatePayload) => {
    try {
      const res = await getNewStatusCandidate(payload)
      console.log('RES', res.data)
      pfCandidateActivities.value = res.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const getActivities = async (payload: getNewStatusCandidatePayload) => {
    try {
      const res = await getNewStatusCandidate(payload)
      const data = res.data
      if (data.SearchedResult.length) {
        const newStatus = data.SearchedResult.filter(
          (result: SearchResult['SearchedResult'][0]) => result.newFlag === true,
        )
        recentActivityCount.value = newStatus.length
      }
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const markSeenPF = async (payload: markSeenPayload) => {
    try {
      await markSeen(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const sendFilesPF = async (payload: sendFilesPayload) => {
    try {
      await sendFiles(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const updateStatusPF = async (payload: updateStatusPayload) => {
    try {
      await updateStatus(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const deleteDocPF = async (payload: deleteDocPayload) => {
    try {
      await deleteDoc(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  return {
    pfList,
    pfCandidateActivities,
    getPFList,
    reorderPF,
    updatePF,
    createPF,
    recentActivityCount,
    uploadPFFile,
    getActivities,
    getNewStatusCandidatePF,
    markSeenPF,
    sendFilesPF,
    updateStatusPF,
    deleteDocPF,
  }
})
