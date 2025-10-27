import type {
  AddEducationPayload,
  AddEducationResponse,
  AddExperiencePayload,
  AddExperienceResponse,
  AddLanguagePayload,
  AddLanguageResponse,
  AddSkillPayload,
  AddSkillResponse,
  CandidateDetailsByIdResponse,
  CandidateDetailsPrivateResponse,
  CandidateDetailsResponse,
  CandidateInfoResponse,
  CreateDocumentPayload,
  DeleteDocPayload,
  UpdateCandidateProfilePayload,
  UpdateCandidateProfileResponse,
} from '~/ts/types/candidate.types'
import type { ApiDeleteResponse } from '~/ts/types/general.types'
import { convertToFormData } from '~/utils/convertToFormData'

const basePath = '/profile/candidate'

export const candidateRepository = ({ $apiV1, $apiV2 } = useNuxtApp()) => ({
  getInfo() {
    return $apiV1<CandidateInfoResponse[]>({
      method: 'GET',
      url: `${basePath}/candidateinfo`,
    })
  },
  getDetails() {
    return $apiV1<CandidateDetailsResponse[]>({
      method: 'GET',
      url: `${basePath}/candidatedetails`,
    })
  },
  getDetailsById(candidate_id: string, PF?: boolean) {
    return $apiV2<CandidateDetailsByIdResponse[]>({
      method: 'GET',
      url: `${basePath}/findbyid?candidate_id=${candidate_id}${PF ? '&progressFlow=true' : ''}`,
    })
  },

  getDetailsByIdPrivate(candidate_id: string) {
    return $apiV2<CandidateDetailsPrivateResponse[]>({
      method: 'GET',
      url: `${basePath}/private/findbyid?candidate_id=${candidate_id}`,
    })
  },
  createProfile(payload: UpdateCandidateProfilePayload) {
    return $apiV1<UpdateCandidateProfileResponse>({
      method: 'POST',
      url: `${basePath}/create`,
      data: payload,
    })
  },
  updateProfile(payload: UpdateCandidateProfilePayload) {
    return $apiV1<UpdateCandidateProfileResponse>({
      method: 'POST',
      url: `${basePath}/update`,
      data: payload,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  updateProfileByRec(payload: UpdateCandidateProfilePayload) {
    return $apiV1<UpdateCandidateProfileResponse>({
      method: 'POST',
      url: `profile/candidate/update/byrecruiter`,
      data: payload,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  addExperience(payload: AddExperiencePayload) {
    return $apiV2<AddExperienceResponse>({
      method: 'POST',
      url: `${basePath}/insert/experience`,
      data: payload,
    })
  },
  updateExperience(payload: AddExperiencePayload) {
    return $apiV2<AddExperienceResponse>({
      method: 'POST',
      url: `${basePath}/update/experience`,
      data: payload,
    })
  },
  deleteExperienceById(experience_id: string) {
    return $apiV2<ApiDeleteResponse>({
      method: 'POST', // 'DELETE'
      url: `${basePath}/delete/experience`,
      data: { id: experience_id },
    })
  },
  addEducation(payload: AddEducationPayload) {
    return $apiV2<AddEducationResponse>({
      method: 'POST',
      url: `${basePath}/insert/education`,
      data: payload,
    })
  },
  updateEducation(payload: AddEducationPayload) {
    return $apiV2<AddEducationResponse>({
      method: 'POST',
      url: `${basePath}/update/education`,
      data: payload,
    })
  },
  deleteEducationById(education_id: string) {
    return $apiV2<ApiDeleteResponse>({
      method: 'POST', // 'DELETE'
      url: `${basePath}/delete/education`,
      data: { id: education_id },
    })
  },
  addLanguage(payload: AddLanguagePayload) {
    return $apiV2<AddLanguageResponse>({
      method: 'POST',
      url: `${basePath}/insert/language`,
      data: payload,
    })
  },
  updateLanguage(payload: AddLanguagePayload) {
    return $apiV2<AddLanguageResponse>({
      method: 'POST',
      url: `${basePath}/update/language`,
      data: payload,
    })
  },
  deleteLanguageById(data: { language_id: string; candidateEmail?: string }) {
    return $apiV2<ApiDeleteResponse>({
      method: 'POST', // 'DELETE'
      url: `${basePath}/delete/language`,
      data: data,
    })
  },
  addSkill(payload: AddSkillPayload) {
    return $apiV2<AddSkillResponse>({
      method: 'POST',
      url: `${basePath}/insert/skill`,
      data: payload,
    })
  },
  deleteSkillById(data: { skillId: string; candidateEmail?: string }) {
    return $apiV2<ApiDeleteResponse>({
      method: 'POST', // 'DELETE'
      url: `${basePath}/delete/skill`,
      data: data,
    })
  },
  createDoc(payload: CreateDocumentPayload) {
    return $apiV1({
      method: 'POST',
      url: `${basePath}/create/doc`,
      data: convertToFormData(payload),
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  updateDoc(payload: CreateDocumentPayload) {
    return $apiV1({
      method: 'POST',
      url: `${basePath}/update/doc`,
      data: convertToFormData(payload),
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  deleteDoc(payload: DeleteDocPayload) {
    return $apiV1<ApiDeleteResponse>({
      method: 'POST', // 'DELETE'
      url: `${basePath}/delete/doc`,
      data: payload,
    })
  },
  deleteProfilePicture() {
    return $apiV1<ApiDeleteResponse>({
      method: 'POST', // 'DELETE'
      url: `${basePath}/deleteprofilepic`,
    })
  },
  deleteProfileVideo() {
    return $apiV1<ApiDeleteResponse>({
      method: 'POST', // 'DELETE'
      url: `${basePath}/deleteprofilevideo`,
    })
  },
  // TODO this should not belong to candidate repository
  getCandidateInterviewVideo(video_id: string) {
    return $apiV1({
      method: 'GET',
      url: `/jobcode/webex/interview?videoid=${video_id}`,
    })
  },
})
