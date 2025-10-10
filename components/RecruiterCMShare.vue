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
        :key="candidate.id"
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
            :value="candidate._id.$oid"
            :inputId="candidate._id.$oid"
            v-model="selectedCandidateIds"
            name="candidateId"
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
        <div v-for="(value, key) in candidateInfo">
          <PrimeCheckbox :value="key" v-model="allowedInfo" :name="key" />
          <label class="ml-3" :for="key">{{ key }}</label>
        </div>
      </div>
      <div class="mb-4 mt-7 flex items-center justify-start gap-2">
        <label class="block font-bold">{{ $t('candidateManagement.shareProfile') }}</label>
        <BaseToggleSwitch @value-change="toggleCandidateProfile" />
      </div>
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div v-for="(value, key) in candidateProfile">
          <PrimeCheckbox :value="key" v-model="allowedProfile" :name="key" />
          <label class="ml-3" :for="key">{{ key }}</label>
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
const selectedCandidateIds = ref<string[]>([])
const allowedInfo = ref<string[]>([])
const allowedProfile = ref<string[]>([])
const link = ref<string>()
const { showInfo, showSuccess } = useMetruToast()
const { t } = useI18n()
const { query } = useRoute()

const candidateInfo = {
  Name: true,
  Email: true,
  'Phone number': true,
  'Video interview': true,
  Address: true,
  Graduation: true,
}

const candidateProfile = {
  'Profile video': true,
  Skills: true,
  'Practical experiences': true,
  Education: true,
  Certificates: true,
  Languages: true,
  'Profile image': true,
  Precire: true,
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

    const infoKeys = allowedInfo.value.map(key => {
      if (key.includes(' ')) {
        const [k1, k2] = key.split(' ')

        return [k1.toLowerCase() + k2[0].toUpperCase() + k2.slice(1), true]
      } else return [key, true]
    })

    const profileKeys = allowedProfile.value.map(key => {
      if (key.includes(' ')) {
        const [k1, k2] = key.split(' ')

        return [k1.toLowerCase() + k2[0].toUpperCase() + k2.slice(1), true]
      } else return [key, true]
    })

    let data = {
      targetEmail: email.value,
      validityInDays: 60,
      bookingId: query.bookingId,
      companyId: query.companyId,
      genreatedLink: _link,
      candidateEmailList: selectedCandidateIds.value,
      ...Object.fromEntries(profileKeys),
      ...Object.fromEntries(infoKeys),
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
  if (step.value === 2) return selectedCandidateIds.value.length > 0
  if (step.value === 3)
    return (
      Object.values(allowedInfo.value).some(value => !!value) &&
      Object.values(allowedProfile.value).some(value => !!value)
    )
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
