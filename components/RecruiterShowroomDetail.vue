<template>
  <div v-if="hasError" class="flex h-40 flex-col items-center justify-center gap-4 rounded-md bg-white p-4">
    <p class="text-center text-2xl">{{ t('showroom.detail.errorMessage') }}</p>
    <BaseButton
      v-if="isCI && userType === 'Recruiter'"
      :label="t('showroom.detail.backToShowrooms')"
      size="small"
      @click="router.push('/recruiter/showroom')"
    />
  </div>
  <div v-else>
    <nav v-if="recInfo" class="mb-4 rounded-md bg-white p-2">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <img :src="recInfo.companyLogo || '/logos/find-hire-logo-dark.svg'" alt="find-hire-logo" class="inline-block h-12" />
          <div>
            <span class="font-semibold">{{ recInfo.companyName }}</span>
            <i class="pi pi-info-circle ml-2 cursor-pointer" style="font-size: 1rem" @click="toggleInfoDialog" />
          </div>
        </div>
        <div class="flex items-center" @click="toggle">
          <img :src="recInfo.recProfilePic || defaultImg" width="50" class="rounded-md" />
          <i class="pi pi-angle-down" style="font-size: 1.5rem; color: var(--primary-color-500)" />
          <PrimePopover ref="op">
            <div class="p-3">
              <p class="mb-2 font-semibold">{{ recInfo.recFirstName }} {{ recInfo.recLastName }}</p>
              <a :href="`mailto:${recInfo.recEmail}`">
                <BaseButton :label="recInfo.recEmail" severity="secondary" icon="pi pi-envelope" />
              </a>
            </div>
          </PrimePopover>
        </div>
      </div>
    </nav>
    <BaseSection v-if="!isEmailDialogOpen" :title="`${t('showroom.detail.showroomName')}: ${showroomTitle}`" border>
      <template #icons>
        <div class="flex flex-wrap items-center justify-center">
          <BaseButton
            v-if="linkDetails?.linkTypePublic"
            :label="t('showroom.detail.requestAccess')"
            size="small"
            class="mr-2"
            @click="isRequestDialogOpen = true"
          />
          <BaseButton
            v-if="selectedCandidate"
            :label="t('showroom.detail.backToOverview')"
            size="small"
            class="mr-2"
            @click="clearSelectedCandidate"
          />
          <BaseButton
            v-if="isCI && userType === 'Recruiter'"
            :label="t('showroom.detail.backToShowrooms')"
            size="small"
            @click="router.push('/recruiter/showroom')"
          />
        </div>
      </template>
      <div v-if="!selectedCandidate">
        <div v-for="(candidate, indx) in candidateProfiles" :key="candidate.candidateEmail" class="mb-4">
          <CandidateDashboardProfileInfo :candidate-details="mapCandidateInfo(candidate, indx)" :is-editable="true">
            <template #rating v-if="!linkDetails?.linkTypePublic">
              <BaseButton :label="t('showroom.detail.book')" size="small" @click="bookCandidate(candidate)" />
            </template>
            <template #actions>
              <div :key="candidate.candidateEmail" class="absolute right-9 flex items-center gap-2">
                <PrimeCheckbox
                  v-if="linkDetails?.linkTypePublic"
                  v-model="candidate.selected"
                  :inputId="candidate.candidateEmail"
                  binary
                />
                <i
                  v-if="!linkDetails?.linkTypePublic"
                  class="pi pi-arrow-right cursor-pointer"
                  style="font-size: 1rem"
                  @click="selectCandidate(candidate)"
                />
              </div>
            </template>
          </CandidateDashboardProfileInfo>
          <BaseDivider class="px-6" />
        </div>
      </div>
      <div v-else>
        <CandidateDashboardProfileInfo :candidate-details="mapCandidateInfo(selectedCandidate)" :is-editable="true">
          <template #rating v-if="!linkDetails?.linkTypePublic">
            <BaseButton :label="t('showroom.detail.book')" size="small" @click="bookCandidate(selectedCandidate)" />
          </template>
          <template #actions>
            <div :key="selectedCandidate.candidateEmail" class="absolute right-9 flex items-center gap-2">
              <PrimeCheckbox
                v-if="linkDetails!.linkTypePublic"
                v-model="selectedCandidate.selected"
                :inputId="selectedCandidate.candidateEmail"
                binary
              />
            </div>
          </template>
        </CandidateDashboardProfileInfo>
      </div>
    </BaseSection>
    <div class="mt-4 grid gap-4" v-if="selectedCandidate && !isEmailDialogOpen">
      <CandidateDashboardSkills
        v-if="selectedCandidate.canSkill?.length"
        :candidateSkills="selectedCandidate.canSkill as any"
        :is-editable="false"
      />
      <CandidateDashboardExperience
        v-if="selectedCandidate.canPracExp?.length"
        :candidateExperience="selectedCandidate.canPracExp as any"
        :is-editable="false"
      />
      <CandidateDashboardEducation
        v-if="selectedCandidate.canEdu?.length"
        :candidateEducation="selectedCandidate.canPracExp as any"
        :is-editable="false"
      />
      <CandidateDashboardLanguages
        v-if="selectedCandidate.canLang?.length"
        :candidateLanguages="selectedCandidate.canLang as any"
        :is-editable="false"
      />
      <CandidateDashboardCertificates
        v-if="selectedCandidate.canDocs?.length"
        :candidateDocs="selectedCandidate.canDocs"
        :is-editable="false"
      />
    </div>
    <BaseDialog
      pt:header="hidden"
      v-model:visible="isInfoDialogOpen"
      dismissableMask
      :style="{ width: '50vw' }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
    >
      <div class="mt-4 flex flex-col items-center text-center">
        <h2 class="mb-4 text-xl font-semibold">{{ t('showroom.detail.candidateInformation') }}</h2>
        <p class="mb-4">
          {{ t('showroom.detail.infoText1') }}
        </p>
        <p class="mb-4">
          {{ t('showroom.detail.infoText2') }}
        </p>
        <p class="mb-4">
          {{ t('showroom.detail.infoText3') }}
        </p>
        <p class="mb-4">
          <strong>{{ t('showroom.detail.example') }}</strong> {{ t('showroom.detail.exampleText1') }}
        </p>
        <p class="mb-4">
          {{ t('showroom.detail.exampleText2') }}
        </p>
        <BaseButton :label="t('showroom.detail.ok')" @click="toggleInfoDialog" />
      </div>
    </BaseDialog>
    <BaseDialog
      v-model:visible="isRequestDialogOpen"
      :style="{ width: '50vw' }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
      modal
      :closable="false"
    >
      <div class="p-4">
        <h2 class="mb-2 text-2xl font-semibold text-primary-500">{{ t('showroom.detail.requestFurtherInfo') }}</h2>
        <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <BaseInput
            name="targetFirstName"
            v-model="bookingFirstName"
            :placeholder="t('showroom.detail.enterFirstName')"
            type="text"
            :label="t('showroom.detail.firstName')"
            label-position="top"
          />
          <BaseInput
            name="targetLastName"
            v-model="bookingLastName"
            :label="t('showroom.detail.lastName')"
            type="text"
            :placeholder="t('showroom.detail.enterLastName')"
            label-position="top"
          />
          <BaseInput
            name="targetEmail"
            v-model="bookingEmail"
            :label="t('showroom.detail.email')"
            :placeholder="t('showroom.detail.enterEmail')"
            type="email"
            label-position="top"
          />
          <BaseInput
            name="targetCompanyName"
            v-model="bookingCompanyName"
            :label="t('showroom.detail.companyName')"
            :placeholder="t('showroom.detail.enterCompanyName')"
            type="text"
            label-position="top"
          />
        </div>
        <div class="mt-4 flex items-center">
          <PrimeCheckbox v-model="bookingTerms" inputId="terms" binary />
          <label for="terms" class="ml-2">
            <i18n-t keypath="showroom.detail.agreeToTerms">
              <a :href="termsAndConditions" class="underline">{{ t('showroom.detail.business') }}</a>
              <a :href="privacyPolicy" class="underline">{{ t('showroom.detail.privacy') }}</a>
            </i18n-t>
          </label>
        </div>
        <h3 class="mt-4 text-lg font-semibold">{{ t('showroom.detail.selectCandidates') }}</h3>
        <div
          v-for="(candidate, indx) in candidateProfiles"
          :key="candidate._id.$oid"
          class="mb-2 flex h-[50px] items-center justify-between rounded-md bg-gray-100 p-2"
        >
          <div class="flex items-center">
            <img
              :src="(candidate.candidate && candidate.candidate[0].canInfo[0]?.cProfilePic) || defaultImg"
              class="h-10 w-10 rounded-full"
            />
            <p class="ml-2">
              <span class="mr-2"
                >{{ (candidate.candidate && candidate.candidate[0].firstName) || 'Candidate' }}
                {{ (candidate.candidate && candidate.candidate[0].lastName) || (indx + 1).toString() }}</span
              >
            </p>
          </div>
          <div class="flex items-center gap-2">
            <PrimeCheckbox v-model="candidate.selected" :inputId="candidate._id.$oid" binary />
          </div>
        </div>
        <div class="mt-6 flex justify-end gap-4">
          <BaseButton :label="t('showroom.detail.cancel')" severity="secondary" @click="isRequestDialogOpen = false" />
          <BaseButton :label="t('showroom.detail.requestAccess')" @click="requestAccess" />
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      v-model:visible="isEmailDialogOpen"
      :style="{ width: '50vw' }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
      modal
      :closable="false"
    >
      <div class="p-4">
        <h2 class="mb-2 text-2xl font-semibold text-primary-500">
          {{ recInfo?.recFirstName || 'Recruiter' }} {{ recInfo?.recLastName || '' }}
          {{ t('showroom.detail.sharedCandidates') }}
        </h2>

        <BaseInput
          v-model="email"
          required
          :label="t('showroom.detail.enterEmailToContinue')"
          name="email"
          type="email"
          :placeholder="t('showroom.detail.enterYourEmail')"
          class="w-full"
        />
        <p class="mt-4 text-sm text-gray-500">
          <i18n-t keypath="showroom.detail.privacyText">
            <template #companyName>{{ recInfo?.companyName || 'Find & Hire' }}</template>
            <template #termsLink>
              <a :href="termsAndConditions" class="underline">{{ t('showroom.detail.termsAndConditions') }}</a>
            </template>
            <template #privacyLink>
              <a :href="privacyPolicy" class="underline">{{ t('showroom.detail.privacyPolicy') }}</a>
            </template>
            <template #cookieLink>
              <a :href="privacyPolicy" class="underline">{{ t('showroom.detail.cookiePolicy') }}</a>
            </template>
          </i18n-t>
        </p>
        <div class="mt-6 flex justify-end">
          <BaseButton :label="t('showroom.detail.submit')" @click="verifyEmail" />
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeMount, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useForm } from 'vee-validate'
import * as yup from 'yup'
import BaseDialog from '~/components/base/Dialog.vue'
import { useSRStore } from '~/stores/showroomStore'
import type { CandidateProfile, LinkInfo, RecruiterCompanyInfo } from '~/ts/types/showroom.types'
import CandidateDashboardProfileInfo from '~/components/CandidateDashboardProfileInfo.vue'
import CandidateDashboardSkills from '~/components/CandidateDashboardSkills.vue'
import CandidateDashboardEducation from '~/components/CandidateDashboardEducation.vue'
import CandidateDashboardLanguages from '~/components/CandidateDashboardLanguages.vue'
import CandidateDashboardCertificates from '~/components/CandidateDashboardCertificates.vue'
import defaultImg from '~/assets/images/user/default-pic.png'
import { isAxiosError } from 'axios'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const showroomStore = useSRStore()
const authStore = useAuthStore()
const recStore = useRecruiterStore()
const { isCI } = storeToRefs(recStore)
const { userType } = storeToRefs(authStore)
const { companyInfo } = storeToRefs(authStore)
const { SRInfo } = storeToRefs(showroomStore)
const linkDetails = ref<LinkInfo>()
const recInfo = ref<RecruiterCompanyInfo>()
const showroomTitle = ref('')
const hasError = ref<boolean>(false)
const { showError, showSuccess } = useMetruToast()
const { applyCIColor } = useCIStyle()
const op = ref()
const isInfoDialogOpen = ref(false)
const selectedCandidate = ref<(CandidateProfile & { selected: boolean }) | null>(null)
const isEmailDialogOpen = ref(false)
const isRequestDialogOpen = ref(false)

const {
  values: emailFormValues,
  defineField: defineEmailField,
  validateField: validateEmailField,
  handleSubmit: handleEmailSubmit,
} = useForm({
  validationSchema: yup.object({
    email: yup.string().email(t('showroom.detail.invalidEmail')).required(t('showroom.detail.emailRequired')),
  }),
})

const [email] = defineEmailField('email')

const {
  values: bookingFormValues,
  defineField: defineBookingField,
  handleSubmit: handleRequestSubmit,
} = useForm({
  validationSchema: yup.object({
    targetFirstName: yup.string().required(t('showroom.detail.firstNameRequired')),
    targetLastName: yup.string().required(t('showroom.detail.lastNameRequired')),
    targetEmail: yup.string().email(t('showroom.detail.invalidEmail')).required(t('showroom.detail.emailRequired')),
    targetCompanyName: yup.string().required(t('showroom.detail.companyNameRequired')),
    terms: yup.bool().oneOf([true], t('showroom.detail.termsRequired')),
  }),
})

const [bookingFirstName] = defineBookingField('targetFirstName')
const [bookingLastName] = defineBookingField('targetLastName')
const [bookingEmail] = defineBookingField('targetEmail')
const [bookingCompanyName] = defineBookingField('targetCompanyName')
const [bookingTerms] = defineBookingField('terms')

const toggle = (event: any) => {
  op.value.toggle(event)
}

const verifyEmail = handleEmailSubmit(async values => {
  console.log('email verified: ', values.email)
  const res = await validateEmailField('email')
  if (!res.valid) {
    return
  }
  if (linkDetails.value?.targetEmail === values.email) {
    isEmailDialogOpen.value = false
  } else {
    showError({ message: t('showroom.detail.emailMismatch') })
  }
})

const termsAndConditions = computed(() => {
  return companyInfo.value?.showRoomBusinessTerms || ''
})

const privacyPolicy = computed(() => {
  return companyInfo.value?.showRoomPrivacyTerms || ''
})

const toggleInfoDialog = () => {
  isInfoDialogOpen.value = !isInfoDialogOpen.value
}

const selectCandidate = (candidate: CandidateProfile & { selected: boolean }) => {
  console.log('candidate: ', candidate)
  selectedCandidate.value = candidate
}

const clearSelectedCandidate = () => {
  selectedCandidate.value = null
}

const bookCandidate = async (candidate: CandidateProfile) => {
  const payload = {
    targetEmail: linkDetails.value!.targetEmail,
    bookingIdList: [candidate.bookingId],
    booking: [
      {
        candidateEmail: candidate.candidateEmail,
        bookingId: candidate.bookingId,
      },
    ],
    generatedLink: linkDetails.value?.genreatedLink || '',
  }

  await showroomStore._bookCandidate(payload)
  showSuccess({
    title: t('showroom.detail.bookingRequestSent'),
    message: t('showroom.detail.bookingRequestSentMessage'),
  })
}

const requestAccess = handleRequestSubmit(async values => {
  const selectedCandidates = candidateProfiles.value.filter(c => c.selected)
  if (!selectedCandidates.length) {
    showError({ message: t('showroom.detail.selectOneCandidate') })
    return
  }

  const payload = {
    targetEmail: values.targetEmail,
    bookingIdList: selectedCandidates.map(c => c.bookingId),
    companyId: linkDetails.value!.companyId,
    candidateEmailList: selectedCandidates.map(c => c.candidateEmail),
    targetFirstName: values.targetFirstName,
    targetLastName: values.targetLastName,
    targetCompanyName: values.targetCompanyName,
  }

  await showroomStore.requestCandidates(payload)
  isRequestDialogOpen.value = false
  showSuccess({ message: t('showroom.detail.requestSent') })
})

onBeforeMount(async () => {
  const id = route.query.id as string
  try {
    if (id) {
      const info = await showroomStore._getSRInfo({ id })
      console.log('info: ', info)

      if (info) {
        recInfo.value = info[info.length - 2] as RecruiterCompanyInfo
        const compName = recInfo.value.companyName
        if (compName) {
          authStore.getCompanyInfo(compName)
        }
        const linkInfo = info[info.length - 1]
        console.log('linkInfo: ', linkInfo)
        linkDetails.value = info[info.length - 1] as LinkInfo
        if (typeof linkInfo === 'object' && linkInfo !== null && 'showroomTitle' in linkInfo) {
          showroomTitle.value = linkInfo.showroomTitle
          if (!linkInfo.linkTypePublic) {
            console.log('private showroom')
            isEmailDialogOpen.value = true
          }
        }
      }
    }
  } catch (e) {
    if (isAxiosError(e)) {
      if (e.response!.data === 'Compnay profile not found') {
        showError({ message: t('showroom.detail.companyProfileNotFound') })
        hasError.value = true
        return
      }
      console.error(e.response!.data)
    }
  }
})

watch(companyInfo, newVal => {
  if (newVal) {
    const styleDetails = newVal.corporateIdentityStyleDetails
    if (styleDetails?.length && styleDetails[0].primaryColor1 && styleDetails[0].secondaryColor1) {
      applyCIColor({ primary: styleDetails[0].secondaryColor1, secondary: styleDetails[0].primaryColor1 })
    }
  }
})

const candidateProfiles = computed(() => {
  const info = SRInfo.value
  if (!info) return []
  const profiles = info.slice(0, -2) as CandidateProfile[]
  return profiles.map(p => ({ ...p, selected: false }))
})

const mapCandidateInfo = (candidateProfile: CandidateProfile, indx?: number) => {
  const candidate = candidateProfile?.candidate && candidateProfile?.candidate[0]
  const canInfo = candidate?.canInfo[0] as any
  return {
    userFirstName: candidate?.firstName || 'Candidate',
    userLastName: candidate?.lastName || (isNaN(indx!) ? '' : (indx! + 1).toString()),
    preferdTypeOfHiring: canInfo?.preferdTypeOfHiring || '',
    careerStage: canInfo?.careerStage || '',
    cAddress: canInfo?.cAddress || '',
    userEmail: candidateProfile?.candidateEmail || '',
    cTelephone: canInfo?.cTelephone || '',
    candidateDOB: canInfo?.candidateDOB || '',
    profession: canInfo?.profession || '',
    company: canInfo?.company || '',
    interCourseofStudies: canInfo?.interCourseofStudies || '',
    universityName: canInfo?.universityName || '',
    interHigestGraduation: canInfo?.interHigestGraduation || '',
    candidateNationality: canInfo?.candidateNationality || '',
    cProfilePic: canInfo?.cProfilePic || '',
    cProfileVideo: candidateProfile?.video_path || candidateProfile?.videoFile || '',
    answers: canInfo?.answers || [],
    canInfo: [{ _id: { $oid: '' } }],
  } as any
}
</script>
