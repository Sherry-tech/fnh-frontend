<template>
  <div>
    <div class="flex w-full items-center justify-between rounded-none bg-white px-6 py-2 shadow-md 2xl:container">
      <div class="flex items-center gap-4">
        <BaseImage :src="companyInfo?.companyLogo" class="w-16" />
        <h3>{{ companyInfo?.companyName }}{{ companyInfo && jobTitle ? `- ${jobTitle}` : '' }}</h3>
        <BaseIcon class="cursor-pointer prime-info-circle" @click="isInfoModalVisible = true" />
      </div>
      <div @click="toggle">
        <BaseImage
          v-if="companyInfo?.recProfilePic"
          :src="companyInfo?.recProfilePic"
          class="inline-block h-16 w-16 cursor-pointer"
        />
      </div>
      <PrimePopover ref="op">
        <div class="p-3">
          <p class="mb-2 font-semibold">{{ companyInfo?.recFirstName }} {{ companyInfo?.recLastName }}</p>
          <a :href="`mailto:${companyInfo?.recEmail}`">
            <BaseButton :label="companyInfo?.recEmail" severity="secondary" icon="pi pi-envelope" />
          </a>
        </div>
      </PrimePopover>
    </div>
    <BaseDialog
      :visible="isModalVisible && !hasError"
      modal
      pt:title="text-left text-secondary-500"
      :style="{ width: '50vw' }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
      :closable="false"
      :header="`${companyInfo?.recFirstName} ${companyInfo?.recLastName} has shared candidates with you`"
    >
      <form @submit.prevent="onSubmit">
        <!-- <p class="mb-4 text-gray-600">Please enter your e-mail address to continue *</p> -->
        <BaseInput name="email" placeholder="Enter your e-mail address" type="email" />
        <p class="mt-4 text-sm text-gray-500">
          Find & Hire is committed to protecting and respecting your privacy, and we’ll only use your personal
          information to administer your access and to provide support for the accessed information. By clicking submit
          below, you consent to allow Find & Hire to store and process the personal information submitted above to
          provide you the content requested. Also you agree to the
          <NuxtLink to="" class="text-primary-500 underline">terms and conditions</NuxtLink>, the
          <NuxtLink to="" class="text-primary-500 underline">privacy policy</NuxtLink>
          and the
          <NuxtLink to="" class="text-primary-500 underline">cookie policy</NuxtLink>
          of Find & Hire.
        </p>
        <div class="mt-6 flex justify-end">
          <BaseButton type="submit" label="Submit" :disabled="!meta.valid" severity="secondary" />
        </div>
      </form>
    </BaseDialog>
    <template v-if="isLoading">
      <Loading v-for="i in 3" :key="i" />
    </template>
    <div v-auto-animate class="mt-16 grid gap-6">
      <BaseSection v-if="hasError" class="text-center">
        <h3 class="text-2xl font-bold">{{ $t('candidateManagement.sharedLinkExpired') }}</h3>
      </BaseSection>

      <template v-if="selectedIndex < 0">
        <CommonCandidateProfileCard
          v-for="(candidate, index) in candidates"
          :key="candidate?._id?.$oid"
          :candidate-details="candidate"
          @show-detail="handleShowDetail(index)"
        />
      </template>

      <template v-else>
        <CommonCandidateProfileCard
          :detail-visible="true"
          :candidate-details="candidates[selectedIndex]"
          @hide-detail="handleHideDetail"
        />
        <!-- A share only carries the sections the recruiter ticked; the rest come
             back absent, and these components render a loading skeleton for
             `undefined`. Render each one only when it actually has rows. -->
        <CandidateDashboardSkills
          v-if="selected?.canSkill?.length"
          :isEditable="false"
          :candidate-skills="selected.canSkill"
        />
        <CandidateDashboardExperience
          v-if="selected?.canPracExp?.length"
          :isEditable="false"
          :candidate-experience="selected.canPracExp"
        />
        <CandidateDashboardEducation
          v-if="selected?.canEdu?.length"
          :isEditable="false"
          :candidate-education="selected.canEdu"
        />
        <CandidateDashboardLanguages
          v-if="selected?.canLang?.length"
          :isEditable="false"
          :candidate-languages="selected.canLang"
        />
        <CandidateDashboardCertificates
          v-if="selected?.canDocs?.length"
          :isEditable="false"
          :candidate-docs="selected.canDocs"
        />
        <BaseSection v-if="selectedPrecire.length">
          <div class="mb-4 flex items-center justify-end gap-3">
            <span class="text-surface-500">{{ $t('candidateManagement.showFullData') }}</span>
            <BaseToggleSwitch v-model="showFullPrecire" />
          </div>
          <PrecireAnalysis :chart-data="precireChartData" category="" full-width />
        </BaseSection>
      </template>
    </div>
  </div>

  <BaseDialog
    :visible="isInfoModalVisible"
    modal
    :style="{ width: '50vw' }"
    :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
    :closable="true"
    @update:visible="isInfoModalVisible = false"
  >
    <div class="flex flex-col items-center gap-4 text-center">
      <BaseIcon class="text-6xl text-secondary-500 prime-info-circle" />
      <h2 class="text-2xl font-bold">Candidate Information</h2>
      <p class="text-gray-600">
        This page contains a variety of different information about a candidate application that has been shared with
        you - such as:
      </p>
      <p class="text-gray-600">
        The video interview, skills of a candidate, education & practical experience and further, relevant application
        information.
      </p>
      <p class="text-gray-600">
        Also it might contain the AI-analysis of the speech effect of a candidate. Based on the individual profile that
        is connected with the position a displayed value might be a fit or not. A value never implies something negative
        about a candidate in case of questions about the individual values we suggest to talk to your consultant.
      </p>
      <p class="text-gray-600">
        Example: A candidate has a 75% value for empathic. Empathic communication conveys a high sensitivity for the
        feelings of other people. People with high results communicate carefully and with consideration for the feelings
        of others. Conversational partners feel that the listener put her-/himself in their position, since statements
        are immediately responded to and feelings are sensitively reacted to.
      </p>
      <p class="text-gray-600">
        The participant appears empathic. She/he responds very carefully to the feelings of her/his counterpart,
        questions them and puts her-/himself in the other person's position. It can happen that she/he loses the
        distance to events and is emotionally strongly taken by others.
      </p>
      <div class="mt-6 flex justify-end">
        <BaseButton label="OK" severity="secondary" @click="isInfoModalVisible = false" />
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import { useForm } from 'vee-validate'
import type { CompanyInfo, SharedCandidateDetail } from '~/ts/types/candidateManagement.types'

definePageMeta({
  layout: 'base-layout',
})

const { showError } = useMetruToast()
const isModalVisible = ref(true)
const isInfoModalVisible = ref(false)

const { handleSubmit, meta } = useForm({
  validationSchema: yup.object({
    email: yup.string().email('Invalid email').required('Email is required'),
  }),
})

const { getSharedCandidates } = useCandidateManagementStore()
const { sharedCandidatesList, isLoading } = storeToRefs(useCandidateManagementStore())

const route = useRoute()

const op = ref()

const toggle = (event: any) => {
  console.log(op.value)
  op.value.toggle(event)
}

// `e` is base64 of "<targetEmail>;<jobTitle>" — v1 reads both halves.
const [email = '', linkJobTitle = ''] = (() => {
  try {
    return atob(route.query.e as string).split(';')
  } catch {
    return [] as string[]
  }
})()
const bookingId = route.query.bookingId as string

const hasError = ref(false)

// v1 bounces an authenticated user off the shared link (it pushed recruiters to
// /job-management) — the overview is meant to be read signed out, and a logged-in
// session would otherwise sit on top of someone else's shared candidates.
const { isLoggedIn, isCandidate, isRecruiter, isAdmin } = useAuthStore()
if (isLoggedIn) {
  navigateTo(isRecruiter ? '/recruiter' : isCandidate ? '/candidate' : isAdmin ? '/admin' : '/')
} else if (!email || !bookingId) {
  hasError.value = true
} else {
  getSharedCandidates(email, bookingId).catch(() => {
    hasError.value = true
  })
}

// The endpoint builds its document as: candidates at keys 0..N-1, then
// `generatedLinkInfo`, then the recruiter/company block appended last
// (RecCandidateLink.swift, AppliedCandidateListByBookingNew). Object.values()
// orders integer-like keys first, so the tail is always [companyInfo, linkInfo]
// and everything before it is a candidate — which is exactly how v1 reads it.
const entries = computed(() =>
  sharedCandidatesList.value ? Object.values(sharedCandidatesList.value).filter(Boolean) : [],
)

const companyInfo = computed(() => (entries.value[entries.value.length - 2] as CompanyInfo) ?? null)

const linkInfo = computed(() => entries.value[entries.value.length - 1] as { jobCodeTitle?: string } | undefined)

const jobTitle = computed(() => linkInfo.value?.jobCodeTitle || linkJobTitle)

const candidates = computed(() =>
  entries.value.slice(0, -2).map((entry, index) => {
    const item = entry as SharedCandidateDetail
    const person = item.candidate?.[0] ?? ({} as NonNullable<SharedCandidateDetail['candidate']>[number])
    // v1's two guards, kept verbatim in intent: unnamed candidates fall back to
    // "Candidate <n>", and a missing/empty canInfo row becomes a blank one so
    // the template can index into it safely.
    const canInfoRow = person.canInfo?.[0]
    return {
      ...item,
      candidate: [
        {
          ...person,
          firstName: person.firstName || 'Candidate',
          lastName: person.firstName && person.lastName ? person.lastName : String(index + 1),
          canInfo: [canInfoRow && !Array.isArray(canInfoRow) ? canInfoRow : {}],
        },
      ],
    } as SharedCandidateDetail
  }),
)

const selectedIndex = ref<number>(-1)

// v1 opens straight into the detail view when the link holds a single candidate.
watch(
  candidates,
  list => {
    if (list.length === 1 && selectedIndex.value < 0) selectedIndex.value = 0
  },
  { immediate: true },
)

const selected = computed(() => (selectedIndex.value < 0 ? undefined : candidates.value[selectedIndex.value]))

const selectedPrecire = computed(() => {
  if (selectedIndex.value < 0) return []
  const precire = candidates.value[selectedIndex.value]?.PrecireData as Array<{ precireResult?: unknown[] }> | undefined
  return (precire?.[0]?.precireResult ?? []) as never[]
})

const showFullPrecire = ref(false)

// v1's analytics chart drops the trailing 20 traits for its compact view
// (analytics.component.vue: `d[0].data.slice(0, d[0].data.length - 20)`),
// leaving the 9 headline traits, and offers a toggle for the full set.
const precireChartData = computed(() => {
  const all = selectedPrecire.value
  if (showFullPrecire.value || all.length <= 20) return all
  return all.slice(0, all.length - 20)
})

const handleShowDetail = (index: number) => {
  selectedIndex.value = index
  setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
}

const handleHideDetail = () => {
  selectedIndex.value = -1
}

const onSubmit = handleSubmit(values => {
  if (values.email === email) {
    isModalVisible.value = false
  } else {
    showError({ message: 'Email does not match.' })
  }
})
</script>
