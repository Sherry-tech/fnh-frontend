<template>
  <div>
    <BaseSection class="mb-4" :title="t('jobManagement.JobAdContact.addRecruiters')" border>
      <div class="flex items-center gap-4">
        <BaseSelect name="recruiter" :options="availableRecruiters" v-model="selectedRecruiter" option-value="value" />
        <BaseButton @click="handleAdd">{{ t('jobManagement.JobAdContact.add') }}</BaseButton>
      </div>
      <div v-if="addedRecruiter" class="mt-4 flex items-center gap-4">
        <BaseImage :src="addedRecruiter.image || defaultImg" alt="recruiter" class="h-12 w-12 rounded-full" />
        <div>
          <p>{{ addedRecruiter.name }}</p>
          <BaseButton @click="handleRemove" variant="danger" size="sm">{{
            t('jobManagement.JobAdContact.remove')
          }}</BaseButton>
        </div>
      </div>
    </BaseSection>
    <BaseSection class="mb-4" :title="t('jobManagement.JobAdContact.departments')" border>
      <p class="mb-2 text-sm text-gray-500">{{ t('jobManagement.JobAdContact.departmentsHint') }}</p>
      <BaseSelect
        name="department"
        :options="departmentOptions!"
        :placeholder="t('jobManagement.JobAdContact.enterDepartments')"
      />
    </BaseSection>
    <BaseSection :title="t('jobManagement.JobAdContact.additionalInfo')" border>
      <div>
        <BaseInput
          type="text"
          name="website"
          :label="t('jobManagement.JobAdContact.website')"
          placeholder="www.example.com"
          v-model="website"
          class="mb-2"
        />
        <!-- <BaseInput type="text" name="tags" :label="t('jobManagement.JobAdContact.tags')" placeholder="Enter tags" /> -->
        <p class="col-span-2 mb-4 font-semibold text-surface-700">
          {{ t('jobManagement.JobAdContact.tags') }}
        </p>
        <div v-auto-animate class="mb-4 flex flex-row flex-wrap gap-4">
          <BaseChip v-for="(tag, indx) in tags" :key="indx" :removable="true" @remove="removeTag(indx)">{{
            tag
          }}</BaseChip>
          <form class="flex items-center" @submit.prevent="addNewTag">
            <BaseInput
              v-model="newTag"
              name="skill"
              type="text"
              :placeholder="t('jobManagement.JobAdContact.addTag')"
              class="max-w-52"
            />
            <BaseButton type="submit" class="ml-4" severity="secondary">{{ $t('global.buttons.add') }}</BaseButton>
          </form>
        </div>
        <BaseInput
          type="text"
          name="internal_reference_number"
          v-model="internalRef"
          :label="t('jobManagement.JobAdContact.internalRef')"
          :placeholder="t('jobManagement.JobAdContact.internalRefPlaceholder')"
        />
      </div>
    </BaseSection>
    <div class="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-between">
      <div class="flex gap-2">
        <BaseButton class="flex-1 sm:flex-none" @click="emit('previous')">{{
          t('jobManagement.JC.previous')
        }}</BaseButton>
        <BaseButton class="flex-1 sm:flex-none" @click="save">{{ t('jobManagement.JC.save') }}</BaseButton>
      </div>
      <BaseButton class="w-full sm:w-auto" @click="handleContinue">{{ t('jobManagement.JAInfo.continue') }}</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import BaseSection from '~/components/base/Section.vue'
import BaseSelect from '~/components/base/Select.vue'
import BaseButton from '~/components/base/Button.vue'
import BaseImage from '~/components/base/Image.vue'
import BaseInput from '~/components/base/Input.vue'
import defaultImg from '~/assets/images/user/default-pic.png'
import { useI18n } from 'vue-i18n'
import type { JobAdDetail } from '~/ts/types/job.types'

const { t } = useI18n()
const { showWarning } = useMetruToast()
const authStore = useAuthStore()
const jobStore = useJobStore()
const { query } = useRoute()
const { recruiters } = storeToRefs(authStore)
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const addedRecruiter = ref<{ name: string; image: string; email: string }>()
const selectedRecruiter = ref<{ name: string; image: string; email: string }>()
const departments = ref<string[]>([])
let recruiterOptions: { label: string; value: { name: string; image: string; email: string } }[] = []
const availableRecruiters = ref<{ label: string; value: { name: string; image: string; email: string } }[]>([])
const departmentOptions = ref<{ label: string; value: string }[]>([])
const newTag = ref<string>('')
const tags = ref<string[]>()
const website = ref<string>()
const internalRef = ref<string>()

const props = defineProps<{
  jobAdDetail: JobAdDetail['JobAd'][0]
  companyDetails: JobAdDetail['JobAd'][0]['companyProfile'][0]
}>()

const removeTag = (indx: number) => {
  const updatedTags = tags.value
  updatedTags?.splice(indx, 1)
  tags.value = updatedTags
}

const addNewTag = () => {
  console.log('tags.value: ', tags.value)
  if (tags.value?.includes(newTag.value.trim())) {
    showWarning({ message: t('jobManagement.JobAdContact.duplicateTag') })
    return
  }
  if (!newTag.value) return
  tags.value = [...(tags.value ?? []), newTag.value.trim()]
  newTag.value = ''
}

onMounted(async () => {
  await authStore.getRecList()
  if (!props.jobAdDetail && recruiterInfo.value) {
    addedRecruiter.value = {
      name: `${recruiterInfo.value.firstName} ${recruiterInfo.value.lastName}`,
      image: recruiterInfo.value.profilePic,
      email: recruiterInfo.value.email,
    }
    await jobStore.addRecruiter({
      companyId: query.companyId,
      bookingId: query.bookingId,
      recruiterEmail: recruiterInfo.value.email,
    })
  } else if (props.jobAdDetail.recruitersList.length === 0 && recruiterInfo.value) {
    addedRecruiter.value = {
      name: `${recruiterInfo.value.firstName} ${recruiterInfo.value.lastName}`,
      image: recruiterInfo.value.profilePic,
      email: recruiterInfo.value.email,
    }
    await jobStore.addRecruiter({
      companyId: query.companyId,
      bookingId: query.bookingId,
      recruiterEmail: recruiterInfo.value.email,
    })
  } else {
    const lastRec = props.jobAdDetail.recruitersList[props.jobAdDetail.recruitersList.length - 1]
    addedRecruiter.value = {
      name: `${lastRec.recFirstName} ${lastRec.recLastName}`,
      image: lastRec.recruiterProfilePic,
      email: lastRec.recruiterEmail,
    }
  }
  recruiterOptions = recruiters.value.map(rec => {
    return {
      label: `${rec.firstName} ${rec.lastName}`,
      value: {
        name: `${rec.firstName} ${rec.lastName}`,
        image: rec.recInfo[0].profilePic,
        email: rec.recInfo[0].recruiterEmail,
      },
    }
  })
  departmentOptions.value = props.companyDetails.companyDepartment.map(depart => {
    return {
      label: depart,
      value: depart,
    }
  })
  tags.value = props.jobAdDetail.tags
  website.value = props.jobAdDetail.website
  internalRef.value = props.jobAdDetail.internalReference

  removeSelectedRec()
})

const update = async () => {
  const paylaod = {
    companyId: query.companyId,
    bookingId: query.bookingId,
    tags: tags.value,
    website: website.value,
    internalRefrence: internalRef.value,
    jobAdDepartment: departments.value,
  }
  await jobStore.updateGeneralInformation(paylaod)
}

const handleContinue = async () => {
  try {
    await update()
    emit('next')
  } catch (e) {
    console.error(e)
  }
}

const save = async () => {
  await update()
  navigateTo('/recruiter/jobManagement')
}

const handleAdd = async () => {
  try {
    if (!selectedRecruiter.value) {
      return
    }
    if (addedRecruiter.value) {
      await jobStore.removeRecruiter({
        companyId: query.companyId,
        bookingId: query.bookingId,
        recruiterEmail: addedRecruiter.value?.email,
      })
    }

    await jobStore.addRecruiter({
      companyId: query.companyId,
      bookingId: query.bookingId,
      recruiterEmail: selectedRecruiter.value?.email,
    })
    addedRecruiter.value = {
      name: selectedRecruiter.value?.name!,
      image: selectedRecruiter.value?.image!,
      email: selectedRecruiter.value?.email!,
    }
    removeSelectedRec()
  } catch (e) {
    console.error(e)
  }
}

const handleRemove = async () => {
  try {
    await jobStore.removeRecruiter({
      companyId: query.companyId,
      bookingId: query.bookingId,
      recruiterEmail: addedRecruiter.value?.email,
    })
    addedRecruiter.value = undefined
    availableRecruiters.value = recruiters.value.map(rec => {
      return {
        label: `${rec.firstName} ${rec.lastName}`,
        value: {
          name: `${rec.firstName} ${rec.lastName}`,
          image: rec.recInfo[0].profilePic,
          email: rec.recInfo[0].recruiterEmail,
        },
      }
    })
  } catch (e) {
    console.error(e)
  }
}

const emit = defineEmits(['previous', 'next'])

const removeSelectedRec = () => {
  availableRecruiters.value = recruiterOptions.filter(rec => rec.value.email !== addedRecruiter.value?.email)
}
</script>
