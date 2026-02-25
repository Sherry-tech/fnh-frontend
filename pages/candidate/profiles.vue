<template>
  <div>
    <div class="flex w-full items-center justify-between rounded-none bg-white px-6 py-2 shadow-md 2xl:container">
      <div class="flex items-center gap-4">
        <BaseImage :src="companyInfo?.companyLogo" class="w-16" />
        <h3>
          {{ companyInfo?.companyName }}
        </h3>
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
      :visible="isModalVisible"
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
    <Loading v-for="i in 3" v-if="isLoading" />
    <div v-auto-animate class="mt-16 grid gap-6">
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
        <CandidateDashboardSkills :isEditable="false" :candidate-skills="candidates[selectedIndex]?.canSkill" />
        <CandidateDashboardExperience
          :isEditable="false"
          :candidate-experience="candidates[selectedIndex]?.canPracExp"
        />
        <CandidateDashboardEducation :isEditable="false" :candidate-education="candidates[selectedIndex]?.canEdu" />
        <CandidateDashboardLanguages :isEditable="false" :candidate-languages="candidates[selectedIndex]?.canLang" />
        <CandidateDashboardCertificates :isEditable="false" :candidate-docs="candidates[selectedIndex]?.canDocs" />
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

const email = atob(route.query.e as string).split(';')[0]
const bookingId = route.query.bookingId as string

getSharedCandidates(email, bookingId)

const companyInfo = computed(() => {
  if (!sharedCandidatesList.value) return null
  const data = Object.values(sharedCandidatesList.value)
  return data[data.length - 2] as CompanyInfo
})

const candidates = computed(() => {
  if (!sharedCandidatesList.value) return []
  const candidateList = Object.values(sharedCandidatesList.value)
  return candidateList.filter(
    (candidate): candidate is SharedCandidateDetail => typeof candidate === 'object' && 'candidateEmail' in candidate,
  )
})

const selectedIndex = ref<number>(-1)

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
