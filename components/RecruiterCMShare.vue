<template>
  <BaseDialog
    :visible="visible"
    dismissableMask
    :header="
      step < 3 ? $t('candidateManagement.shareCandidatesTitle', { step: step }) : $t('candidateManagement.linkToShare')
    "
    pt:title="text-left"
    :pt="dialogPassThrough"
    pt:content="flex items-center justify-center flex-col p-6"
  >
    <!-- Step 1: Email Input -->
    <div v-if="step === 1" class="w-full">
      <label class="mb-2 block">{{ $t('candidateManagement.enterEmail') }}</label>
      <BaseInput type="email" class="w-full" placeholder="Enter email" name="email" v-model="email" />
      <div v-if="emailTouched && !isEmailValid" class="mt-1 text-sm text-red-500">Please enter a valid email.</div>
    </div>

    <!-- Step 2: Candidate Selection -->
    <div v-if="step === 2" class="w-full">
      <label class="mb-2 block">{{ $t('candidateManagement.selectCandidates') }}</label>
      <div
        v-for="(candidate, index) in list"
        :key="candidate.userEmail"
        class="mb-4 flex items-center justify-start rounded border p-2"
      >
        <img :src="candidate.cProfilePic || '/user/default-pic.png'" class="mr-4 h-16 w-16 rounded" />
        <div class="flex-1">
          <div class="font-bold">{{ candidate.userFirstName + ' ' + candidate.userLastName }}</div>
          <div>{{ candidate.experienceLevel }}</div>
        </div>
        <div class="flex items-center justify-end">
          <PrimeCheckbox
            class="!w-fit"
            :value="candidate.userEmail"
            :inputId="candidate.userEmail"
            v-model="selectedCandidateEmails"
            name="candidateEmail"
            message=""
          />
        </div>
      </div>
    </div>

    <!-- Step 3: Confirm Candidates -->
    <div v-if="step === 3" class="w-full">
      <div class="mb-4 flex items-center justify-start gap-2">
        <label class="block font-bold">{{ $t('candidateManagement.selectInfo') }}</label>
        <BaseToggleSwitch @value-change="toggleCandidateInfo" />
      </div>
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div v-for="(label, key) in candidateInfo" :key="key">
          <PrimeCheckbox :value="key" v-model="allowedInfo" :inputId="key" :name="key" />
          <label class="ml-3" :for="key">{{ label }}</label>
        </div>
      </div>
      <div class="mb-4 mt-7 flex items-center justify-start gap-2">
        <label class="block font-bold">{{ $t('candidateManagement.shareProfile') }}</label>
        <BaseToggleSwitch @value-change="toggleCandidateProfile" />
      </div>
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div v-for="(label, key) in candidateProfile" :key="key">
          <PrimeCheckbox :value="key" v-model="allowedProfile" :inputId="key" :name="key" />
          <label class="ml-3" :for="key">{{ label }}</label>
        </div>
      </div>
    </div>

    <div v-if="step === 4">
      <div>{{ $t('candidateManagement.useLink') + ' ' + email }}</div>
      <div class="flex items-center gap-2">
        <BaseInput name="link" type="text" v-model="link" readonly class="flex-1" />
        <BaseIcon class="cursor-pointer text-xl prime-copy" @click="copyLink" />
      </div>
    </div>

    <!-- Footer -->
    <template #footer>
      <div class="flex justify-end gap-2">
        <BaseButton :label="$t('global.general.cancel')" @click="emit('close')" />
        <BaseButton
          :label="step < 4 ? $t('global.buttons.continue') : $t('global.buttons.share')"
          :disabled="!canContinue"
          @click="handleContinue"
          severity="secondary"
        />
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import * as yup from 'yup'
import { candidateManagementRepository } from '~/repository/candidateManagement'

const props = defineProps<{ visible: boolean }>()
const emit = defineEmits(['close', 'share'])
const CMStore = useCandidateManagementStore()
const { list } = storeToRefs(CMStore)
const step = ref(1)
const email = ref('')
const emailTouched = ref(false)
const CMRepo = candidateManagementRepository()
// Must hold candidate EMAILS, not ids: the backend resolves a share with
// `$in` on VideoAnswer.candidateEmail, so anything else silently matches
// nothing and the recipient opens a link with no candidates on it.
const selectedCandidateEmails = ref<string[]>([])
const allowedInfo = ref<string[]>([])
const allowedProfile = ref<string[]>([])
const link = ref<string>()
const { showInfo, showSuccess } = useMetruToast()
const { t } = useI18n()
const { query } = useRoute()

// Keys are the exact flag names the backend reads (RecCandidateLink.swift,
// AppliedCandidateListByBookingNew); values are the labels shown in the dialog.
// Anything else silently resolves to `false` server-side and the field is
// stripped from the shared view — which is how "Name" instead of "name" turned
// every shared candidate into "Candidate 1".
const candidateInfo = {
  name: 'Name',
  email: 'Email',
  phoneNumber: 'Phone number',
  videoInterview: 'Video interview',
  address: 'Address',
  graduation: 'Graduation',
}

const candidateProfile = {
  profileVideo: 'Profile video',
  skills: 'Skills',
  practicalExperiences: 'Practical experiences',
  education: 'Education',
  certificates: 'Certificates',
  languages: 'Languages',
  profileImage: 'Profile image',
  precire: 'Precire',
}

const toggleCandidateInfo = (val: boolean) => {
  if (val) {
    allowedInfo.value = Object.keys(candidateInfo)
  } else {
    allowedInfo.value = []
  }
}

const toggleCandidateProfile = (val: boolean) => {
  if (val) {
    allowedProfile.value = Object.keys(candidateProfile)
  } else {
    allowedProfile.value = []
  }
}

// Copy link to clipboard
function copyLink() {
  navigator.clipboard.writeText(link.value!)
  showInfo({ message: t('jobManagement.linkCopied') })
}

const sendLink = async () => {
  try {
    await CMRepo.sendShareCandidateEmail({
      targetEmail: email.value,
      bookingId: query.bookingId,
      companyId: query.companyId,
    })
    showSuccess({ message: t('candidateManagement.sentEmail') })
    emit('close')
    step.value = 1
  } catch (e) {
    console.error(e)
  }
}

const generateLink = async () => {
  try {
    const _link = `${window.location.origin}/candidate/profiles?e=${window.btoa(
      `${email.value};${query.jobTitle}`,
    )}&bookingId=${query.bookingId}`

    link.value = _link

    // v1 posts the full set with explicit true/false rather than only the
    // checked ones, so a re-share can also turn a permission back off.
    const flags = Object.fromEntries([
      ...Object.keys(candidateInfo).map(key => [key, allowedInfo.value.includes(key)]),
      ...Object.keys(candidateProfile).map(key => [key, allowedProfile.value.includes(key)]),
    ])

    const data = {
      targetEmail: email.value,
      validityInDays: 60,
      bookingId: query.bookingId,
      companyId: query.companyId,
      genreatedLink: _link,
      candidateEmailList: selectedCandidateEmails.value,
      ...flags,
    }

    step.value = 4

    await CMRepo.saveShareLink(data)
  } catch (e) {
    console.log(e)
  }
}

const { isFieldValid } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().max(50).email().required().lowercase(),
    }),
  ),
})

const isEmailValid = computed(() => {
  const _email = email.value
  return isFieldValid('email')
})

const canContinue = computed(() => {
  if (step.value === 1) return isEmailValid.value
  if (step.value === 2) return selectedCandidateEmails.value.length > 0
  if (step.value === 3) return allowedInfo.value.length > 0 && allowedProfile.value.length > 0
  if (step.value === 4) return true
  return false
})

const handleContinue = () => {
  if (step.value === 1) {
    step.value++
  } else if (step.value === 2) {
    step.value++
  } else if (step.value === 3) {
    console.log('GEBN')
    generateLink()
  } else if (step.value === 4) {
    sendLink()
  }
}

const handleCloseButtonClick = () => emit('close')
const dialogPassThrough = { headerActions: { onClick: handleCloseButtonClick } }
</script>
