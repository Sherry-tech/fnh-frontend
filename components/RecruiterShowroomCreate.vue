<template>
  <div class="p-4">
    <BaseSection :title="title" border>
      <div>
        <div class="grid grid-cols-1 gap-4">
          <BaseInput
            v-model="showroom.showroomTitle"
            label-position="top"
            type="text"
            name="showroomTitle"
            :label="$t('showroom.create.showroomTitle')"
            :placeholder="$t('showroom.create.enterShowroomTitle')"
            autocomplete="on"
            required
          />
        </div>

        <div class="mt-5">
          <div class="my-8 flex items-center justify-between border-b border-primary-500 pb-2">
            <h3 class="text-xl">{{ $t('showroom.create.accessInformation') }}</h3>
            <div class="flex">
              <p class="mr-3">{{ $t('showroom.create.publicShowroom') }}</p>
              <BaseToggleSwitch v-model="showroom.linkTypePublic" />
            </div>
          </div>

          <p class="mb-8">{{ $t('showroom.create.enterAccessDetails') }}</p>
        </div>

        <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <BaseInput
            name="targetFirstName"
            v-model="showroom.targetFirstName"
            :placeholder="$t('showroom.create.enterFirstName')"
            :disabled="showroom.linkTypePublic"
            type="text"
            :label="$t('showroom.create.firstName')"
            label-position="top"
          />
          <BaseInput
            name="targetLastName"
            v-model="showroom.targetLastName"
            :label="$t('showroom.create.lastName')"
            type="text"
            :placeholder="$t('showroom.create.enterLastName')"
            :disabled="showroom.linkTypePublic"
            label-position="top"
          />
          <BaseInput
            name="targetCompanyName"
            v-model="showroom.targetCompanyName"
            :label="$t('showroom.create.company')"
            :placeholder="$t('showroom.create.enterCompany')"
            type="text"
            :disabled="showroom.linkTypePublic"
            label-position="top"
          />
          <BaseInput
            name="targetEmail"
            v-model="showroom.targetEmail"
            :label="$t('showroom.create.email')"
            :placeholder="$t('showroom.create.enterEmail')"
            type="email"
            :disabled="showroom.linkTypePublic"
            label-position="top"
          />
        </div>

        <div class="mt-5">
          <div class="my-8 flex items-center justify-between border-b border-primary-500 pb-2">
            <h3 class="text-xl">{{ $t('showroom.create.generalFreelancerInformation') }}</h3>
            <div>
              <PrimeCheckbox
                v-model="toggleShareCandInfo"
                inputId="toggleShareCandInfo"
                binary
                @change="toggleAllShareCandInfo"
                :disabled="showroom.linkTypePublic"
              />
              <label class="ml-2" for="toggleShareCandInfo">{{
                toggleShareCandInfo ? $t('showroom.create.selectNone') : $t('showroom.create.selectAll')
              }}</label>
            </div>
          </div>

          <p class="mb-8">{{ $t('showroom.create.shareApplicationInformation') }}</p>
        </div>

        <div class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-3">
          <div v-for="(val, key) in shareCandInfo" :key="`info-${key}`" class="flex items-center gap-2">
            <PrimeCheckbox v-model="shareCandInfo[key]" :inputId="key" binary :disabled="showroom.linkTypePublic" />
            <label>{{ $t(formatModalText(key)) }}</label>
          </div>
        </div>

        <div class="mt-5">
          <div class="my-8 flex items-center justify-between border-b border-primary-500 pb-2">
            <h3 class="text-xl">{{ $t('showroom.create.dossierInformation') }}</h3>
            <div>
              <PrimeCheckbox
                v-model="toggleShareCandProfile"
                inputId="toggleShareCandProfile"
                binary
                @change="toggleAllShareCandProfile"
                :disabled="showroom.linkTypePublic"
              />
              <label class="ml-2" for="toggleShareCandInfo">{{
                toggleShareCandProfile ? $t('showroom.create.selectNone') : $t('showroom.create.selectAll')
              }}</label>
            </div>
          </div>

          <p class="mb-8">{{ $t('showroom.create.shareDossierInformation') }}</p>
        </div>

        <div class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-3">
          <div v-for="(val, key) of shareCandProfile" :key="`info-${key}`" class="flex items-center gap-2">
            <PrimeCheckbox v-model="shareCandProfile[key]" :inputId="key" binary :disabled="showroom.linkTypePublic" />
            <label>{{ $t(formatModalText(key)) }}</label>
          </div>
        </div>
      </div>
    </BaseSection>

    <BaseSection :title="$t('showroom.create.candidateSelection')" border class="mt-4">
      <BaseSelect
        class="mb-2"
        name="selectedJobCode"
        v-model="selectedJobCode"
        :label="$t('showroom.create.chooseCandidates')"
        :placeholder="$t('showroom.create.selectJobcode')"
        :options="jobCodeOptions"
        option-label="label"
        option-value="value"
      />

      <div
        v-for="candidate in filteredCandidateSelections"
        :key="candidate._id"
        class="mb-2 flex h-[50px] items-center justify-between rounded-md bg-gray-100 p-2"
        :class="{ 'border-[1px] border-primary-500': candidate.selected }"
      >
        <div class="flex items-center">
          <img :src="candidate.cProfilePic || defaultImg" class="h-10 w-10 rounded-full" />
          <p class="ml-2">
            <span class="mr-2">{{ candidate.userFirstName }} {{ candidate.userLastName }}</span> |
            <span class="ml-2">{{ candidate.Application[0].jobCodeTitle }}</span>
          </p>
        </div>
        <div class="flex items-center gap-2">
          <PrimeCheckbox v-model="candidate.selected" :inputId="candidate._id" binary />
        </div>
      </div>
    </BaseSection>

    <BaseSection :title="$t('showroom.create.checkSelection')" v-if="selectedCandidates.length" class="mt-4" border>
      <div>
        <p class="mb-4">{{ $t('showroom.create.reviewSelection') }}</p>
        <div>
          <div
            v-for="candidate in selectedCandidates"
            :key="candidate._id"
            class="mb-2 flex h-[50px] items-center justify-between rounded-md bg-gray-100 p-2"
          >
            <div class="flex items-center">
              <img :src="candidate.cProfilePic || defaultImg" class="h-10 w-10 rounded-full" />
              <p class="ml-2">
                <span class="mr-2">{{ candidate.userFirstName }} {{ candidate.userLastName }}</span> |
                <span class="ml-2">{{ candidate.Application[0].jobCodeTitle }}</span>
              </p>
            </div>
            <div class="flex items-center">
              <BaseIcon class="prime mr-3 cursor-pointer prime-trash" @click="candidate.selected = false" />
            </div>
          </div>
        </div>
      </div>
    </BaseSection>

    <BaseSection :title="$t('showroom.create.linkToShowroom')" class="mt-4" border>
      <p>{{ $t('showroom.create.shareLink') }}</p>
      <div class="mt-2 flex items-center justify-between">
        <a v-if="showroomId" :href="getUrlString" target="_blank" class="text-blue-500 hover:underline">{{
          getUrlString
        }}</a>
        <p v-else>{{ $t('showroom.create.generateLink') }}</p>
        <BaseButton @click="copied">
          {{ $t('showroom.create.copyUrl') }}
        </BaseButton>
      </div>
      <div class="mt-4 flex justify-between">
        <div>
          <BaseButton @click="goBack">{{ $t('showroom.create.cancel') }}</BaseButton>
        </div>
        <div>
          <BaseButton @click="save">
            {{ showroomId ? $t('showroom.create.update') : $t('showroom.create.create') }}
          </BaseButton>
        </div>
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onBeforeMount, watch } from 'vue'
import { useCandidateManagementStore } from '~/stores/candidateManagementStore'
import { useRecruiterStore } from '~/stores/recruiterStore'
import { useAuthStore } from '~/stores/authStore'
import { showroomRepository } from '~/repository/showroom'
import defaultImg from '~/assets/images/user/default-pic.png'
import type { ShowroomPayload } from '~/ts/types/showroom.types'
import { useSRStore } from '~/stores/showroomStore'

const { t } = useI18n()
const router = useRouter()
const route = useRoute('recruiter-showroomCreate')
const SRStore = useSRStore()
const { selectedSR } = storeToRefs(SRStore)
const candidateManagementStore = useCandidateManagementStore()
const { showSuccess, showError } = useMetruToast()
const authStore = useAuthStore()
const showroomRepo = showroomRepository()

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const showroomId = ref('')
const showroom = reactive<Partial<ShowroomPayload>>({
  showroomTitle: '',
  targetFirstName: '',
  targetLastName: '',
  targetCompanyName: '',
  targetEmail: '',
  linkTypePublic: false,
})

const selectedJobCode = ref('')
const candidateSelections = ref<any[]>([])
const filteredCandidateSelections = ref<any[]>([])

const shareCandInfo = reactive({
  name: false,
  email: false,
  phoneNumber: false,
  videoInterview: false,
  address: false,
  graduation: false,
})

const shareCandProfile = reactive({
  profileVideo: false,
  skills: false,
  practicalExperiences: false,
  education: false,
  certificates: false,
  languages: false,
  profileImage: false,
  precire: false,
})

const getUrlString = computed(() => {
  return `${window.location.origin}/viewShowroom?id=${showroomId.value}`
})

const selectedCandidates = computed(() => {
  return candidateSelections.value.filter(cand => cand.selected)
})

const toggleShareCandInfo = ref(false)
const toggleShareCandProfile = ref(false)

const jobCodes = computed(() => {
  const jobCodeSet = new Set<string>()
  candidateSelections.value.forEach(cand => {
    if (cand.Application[0]?.jobCodeTitle) {
      jobCodeSet.add(cand.Application[0].jobCodeTitle)
    }
  })
  return Array.from(jobCodeSet)
})

const jobCodeOptions = computed(() => {
  return jobCodes.value.map(item => ({ label: t(item), value: item }))
})

const title = computed(() => {
  return !route.query.id ? t('showroom.create.title') : t('showroom.update.title')
})

watch(selectedJobCode, newValue => {
  onJobCodeChange(newValue)
})

watch(
  () => showroom.linkTypePublic,
  isPublic => {
    if (isPublic) {
      for (const key in shareCandInfo) {
        shareCandInfo[key as keyof typeof shareCandInfo] = false
      }
      for (const key in shareCandProfile) {
        shareCandProfile[key as keyof typeof shareCandProfile] = false
      }

      showroom.targetFirstName = ''
      showroom.targetLastName = ''
      showroom.targetCompanyName = ''
      showroom.targetEmail = ''
      toggleShareCandInfo.value = false
      toggleShareCandProfile.value = false
    }
  },
)

onBeforeMount(async () => {
  const id = route.query.id
  if (id) {
    showroomId.value = id as string
  }

  if (selectedSR.value) {
    const {
      showroomTitle,
      targetFirstName,
      targetLastName,
      targetCompanyName,
      targetEmail,
      linkTypePublic,
      name,
      email,
      phoneNumber,
      videoInterview,
      address,
      graduation,
      profileVideo,
      skills,
      practicalExperiences,
      education,
      certificates,
      languages,
      profileImage,
      precire,
      candidateEmailList,
    } = selectedSR.value
    showroom.showroomTitle = showroomTitle
    showroom.targetFirstName = targetFirstName
    showroom.targetLastName = targetLastName
    showroom.targetCompanyName = targetCompanyName
    showroom.targetEmail = targetEmail
    showroom.linkTypePublic = linkTypePublic
    shareCandInfo.name = name
    shareCandInfo.email = email
    shareCandInfo.phoneNumber = phoneNumber
    shareCandInfo.videoInterview = videoInterview
    shareCandInfo.address = address
    shareCandInfo.graduation = graduation
    shareCandProfile.profileVideo = profileVideo
    shareCandProfile.skills = skills
    shareCandProfile.practicalExperiences = practicalExperiences
    shareCandProfile.education = education
    shareCandProfile.certificates = certificates
    shareCandProfile.languages = languages
    shareCandProfile.profileImage = profileImage
    shareCandProfile.precire = precire
  }

  if (!authStore.companyInfo?.companyId) {
    await authStore.getCompanyInfo()
  }
  if (authStore.companyInfo?.companyId) {
    await candidateManagementStore.getCompanyCandidates(authStore.companyInfo.companyId)
  }
  const candidates = candidateManagementStore.companyCandidates

  const processedCandidates = candidates
    .map(cand => ({ ...cand, selected: false }))
    .filter(cand => cand.Application?.length)

  const finalCandidates: any[] = []
  processedCandidates.forEach(cand => {
    if (cand.Application.length > 1) {
      cand.Application.forEach(application => {
        finalCandidates.push({ ...cand, Application: [application] })
      })
    } else {
      finalCandidates.push(cand)
    }
  })

  candidateSelections.value = finalCandidates.filter(cand => cand.Application[0]?.jobCodeTitle)
  filteredCandidateSelections.value = candidateSelections.value

  if (selectedSR.value?.candidateEmailList?.length) {
    candidateSelections.value.forEach(candidate => {
      if (selectedSR.value?.candidateEmailList.includes(candidate.userEmail)) {
        candidate.selected = true
      }
    })
  }
})

const formatModalText = (val: string) => {
  let index = val.search(/[A-Z]/)
  if (index === -1) return capitalize(val)
  const str = val.replace(val[index], ` ${val[index]}`).split(' ')
  return `${capitalize(str[0])} ${capitalize(str[1])}`
}

const onJobCodeChange = (value: string) => {
  filteredCandidateSelections.value = candidateSelections.value.filter(
    cand => cand.Application[0].jobCodeTitle === value,
  )
}

const save = async () => {
  if (!showroom.showroomTitle) {
    showError({ message: t('showroom.create.showroomTitleRequired') })
    return
  }
  if (selectedCandidates.value.length === 0) {
    showError({ message: t('showroom.create.atLeastOneCandidate') })
    return
  }
  const data: Partial<ShowroomPayload> = {
    ...showroom,
    ...shareCandInfo,
    ...shareCandProfile,
  }

  const bookingIdList = selectedCandidates.value.map(cand => cand.Application[0].bookingId)
  const candidateEmailList = selectedCandidates.value.map(cand => cand.userEmail)
  const companyId = authStore.companyInfo?.companyId

  if (showroomId.value) {
    data.id = showroomId.value
  }

  const payload = {
    ...data,
    bookingId: bookingIdList[0],
    bookingIdList,
    candidateEmailList,
    companyId,
    generatedLink: getUrlString.value,
  }

  try {
    const res = await showroomRepo.createSR(payload as ShowroomPayload)
    showroomId.value = res.data
    showSuccess({
      message: route.query.id ? 'Showroom updated successfully' : 'Showroom created successfully',
    })
    router.push('/recruiter/showroom')
  } catch (error) {
    console.error(error)
  }
}

const copied = async () => {
  await navigator.clipboard.writeText(getUrlString.value)
  showSuccess({
    message: 'Link copied to clipboard',
  })
}

const goBack = () => {
  selectedSR.value = null
  router.back()
}

const toggleAllShareCandInfo = () => {
  if (showroom.linkTypePublic) return
  for (let key in shareCandInfo) {
    shareCandInfo[key as keyof typeof shareCandInfo] = toggleShareCandInfo.value
  }
}

const toggleAllShareCandProfile = () => {
  if (showroom.linkTypePublic) return
  for (let key in shareCandProfile) {
    shareCandProfile[key as keyof typeof shareCandProfile] = toggleShareCandProfile.value
  }
}
</script>
