<template>
  <div>
    <div v-if="showProfile" class="mx-auto grid max-w-[1080px] gap-6">
      <CandidateDashboardProfile
        :isEditable="isEditable"
        :candidate-details="candidateDetails"
        :internalRef="internalRef"
      >
        <template #actions="{ toggleVisible, edit }">
          <div class="absolute right-8">
            <BaseIcon
              class="cursor-pointer text-2xl prime-file-edit"
              v-if="recruiterInfo?.corporateInfo.dossierEnabled && !fromRS"
              v-tooltip.top="'Add internal reference'"
              @click="toggleRefrence"
            />

            <i
              v-if="!fromRS && isLoggedIn"
              v-tooltip.top="$t('View candidate dossier')"
              class="iconify cursor-pointer text-2xl prime-print"
              @click="navigate"
            />

            <BaseIcon
              v-tooltip.top="'Edit'"
              class="cursor-pointer text-2xl prime-pencil"
              @click="edit"
              v-if="isEditable && !fromRS"
            />
          </div>
        </template>
      </CandidateDashboardProfile>
      <CandidateDashboardSkills :isEditable="isEditable" :candidate-skills="candidateDetails?.canSkill" />
      <CandidateDashboardExperience :isEditable="isEditable" :candidate-experience="candidateDetails?.canPracExp" />
      <CandidateDashboardEducation :isEditable="isEditable" :candidate-education="candidateDetails?.canEdu" />
      <CandidateDashboardLanguages :isEditable="isEditable" :candidate-languages="candidateDetails?.canLang" />
      <CandidateDashboardCertificates
        :isEditable="false"
        :isPFEnabled="!!isPFEnabled"
        :candidate-docs="candidateDetails?.canDocs"
        :candidate-details="candidateDetails!"
      />
    </div>
    <div v-else>
      <div class="flex h-screen flex-col items-center justify-center">
        <Loading v-for="i in 3" v-if="loading" />
        <div v-else class="text-center">
          <BaseIcon class="mb-4 text-8xl text-primary-500 ph-smiley-sad" />
          <h1 class="mb-4 text-3xl font-bold text-surface-700 md:text-4xl">{{ $t('Profile not public') }}</h1>
          <p class="mb-4 text-xl font-light text-surface-800">
            {{ $t('This user has not shared the profile publicly') }}
          </p>
        </div>
      </div>
    </div>
    <CandidateRefrenceModal
      :reference="internalRef"
      :email="candidateDetails?.canInfo?.[0]?.email || ''"
      v-model:visible="showRefrenceModal"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'recruiter-layout',
})

const route = useRoute('candidate-profile-id')
const { getDetailsById } = useCandidateStore()
const CMStore = useCandidateManagementStore()
const { candidateDetailsById: candidateDetails } = storeToRefs(useCandidateStore())
const { isRecruiter, isLoggedIn } = storeToRefs(useAuthStore())
const loading = ref<boolean>(false)
const internalRef = ref('')
const showRefrenceModal = ref<boolean>(false)
const { recruiterInfo, isCI } = storeToRefs(useRecruiterStore())
const isPFEnabled = ref<boolean>(false)
// const { candidateDetails, isLoading } = storeToRefs(useCandidateStore())
onMounted(async () => {
  loading.value = true
  const details = await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
  if (route.query.companyId && route.query.bookingId) {
    //fetch applied list to check if candidate has applied to this company booking
    const appliedList = await CMStore.getAppliedList(
      route.query.companyId as string,
      route.query.bookingId as string,
      true,
    )
    const selectedCandidate = appliedList.find((item: any) => item.candidate[0].email === details?.canInfo?.[0].email)
    console.log('selectedCandidate: ', selectedCandidate)
    internalRef.value = selectedCandidate ? selectedCandidate.internalReference || '' : ''
  }
  //!!details?.corporateInfo![0].progressFlowEnabled &&
  isPFEnabled.value = !!recruiterInfo.value?.corporateInfo.progressFlowEnabled
  loading.value = false
})

const navigate = () => {
  if (!recruiterInfo.value?.corporateInfo.dossierEnabled) return
  navigateTo(`/candidate/dossier?id=${route.params.id}`, { open: { target: '_blank' } })
}
const fromRS = computed(() => {
  return !!route.query.fromRS
})

const toggleRefrence = () => {
  showRefrenceModal.value = true
}

// Must mirror what POST /v1/profile/candidate/update/byrecruiter enforces, otherwise
// the UI offers an edit the API then rejects with 403 ("Profile does not Exist or not
// belongs to CI company or recruiter editing not enabled"). Note the companyId compare
// is deliberately guarded: with `==` two undefined ids matched each other and wrongly
// marked a non-CI candidate editable.
const isEditable = computed(() => {
  const recruiterCompanyId = recruiterInfo.value?.corporateInfo.companyId
  return (
    isRecruiter.value &&
    isCI.value &&
    // only hide on an explicit false — the flag is typed on corporateInfo but if the
    // info endpoint ever omits it we must not blank out editing for everyone
    recruiterInfo.value?.corporateInfo.candidateEdit !== false &&
    // per-candidate consent. The company-level `candidateEdit` flag above only says the
    // feature is bought; this one is the "recruiter editing not enabled" arm of the API's
    // 403 and is what actually differs per candidate, so it must be checked too.
    candidateDetails.value?.recruiterEdit === true &&
    !!recruiterCompanyId &&
    candidateDetails.value?.companyId === recruiterCompanyId
  )
})

const showProfile = computed(() => {
  if (route.query.fromCM || route.query.fromPf) return true
  return candidateDetails.value?.profileSharing
})
</script>
