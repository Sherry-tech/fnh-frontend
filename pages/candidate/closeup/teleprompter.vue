<template>
  <div v-if="!closeupDetails" class="flex items-center justify-center">
    <BaseProgressSpinner />
  </div>
  <div v-else class="grid gap-6">
    <BaseCard>
      <template #content>
        <div class="flex items-center justify-between">
          <div class="flex flex-wrap items-center gap-4">
            <NuxtLink to="/candidate/closeup/yourCloseup">
              <div class="mr-4 flex items-center justify-center text-xl text-primary-500 md:text-2xl">
                <BaseIcon class="mr-2 prime-arrow-left" />
                <span>{{ $t('Back to dashboard') }}</span>
              </div>
            </NuxtLink>
          </div>

          <div class="hidden flex-wrap items-center gap-4 md:flex">
            <BaseButton severity="secondary" class="leading-none" :label="$t('Save')" :loading="saving" @click="save"/>
          </div>
        </div>
      </template>
    </BaseCard>

    <BaseCard>
      <template #content>
        <div class="flex justify-end">
          <CandidateCloseupInfoVideo video-name="closeup-teleprompter-video" />
        </div>
        <CandidateCloseupTeleprompterInput
          header="Cover letter"
          :text="closeupDetails?.coverLetterText"
          :is-uploaded="!!closeupDetails?.metruVideoCoverLetter"
          @change="handleChange"
        />
        <CandidateCloseupTeleprompterInput
          header="CV"
          :text="closeupDetails?.cvText"
          :is-uploaded="!!closeupDetails?.metruVideoCV"
          @change="handleChange"
        />
        <CandidateCloseupTeleprompterInput
          header="Skills"
          :text="closeupDetails?.skillText"
          :is-uploaded="!!closeupDetails?.metruVideoSkills"
          @change="handleChange"
        />
      </template>
    </BaseCard>

    <BaseCard>
      <template #content>
        <div class="flex items-center justify-between">
          <div class="flex w-2/3 items-center gap-4">
            <BaseSelect name="language" placeholder="Select language" :options="languageList" />
            <BaseSelect name="fieldOfActivity" placeholder="Select field of activity" :options="fieldsOfActivity" />
          </div>

          <div class="hidden flex-wrap items-center gap-4 md:flex">
            <BaseButton severity="secondary" class="leading-none" disabled>Analyse</BaseButton>
            <CandidateCloseupInfoVideo video-name="closeup-precire-video" />
          </div>
        </div>
      </template>
    </BaseCard>

    <BaseCard>
      <template #content>
        <div class="flex h-56 items-center justify-between text-center">
          <h1 class="text-4xl">
            {{ $t('This is how you make the perfect impression - with our AI competence impact analysis') }}
          </h1>
        </div>
      </template>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
const { languageList } = useLanguageList()
const { fieldsOfActivity } = useFieldsOfActivity()
const { closeupDetails } = storeToRefs(useCandidateStore())
const { getDetails } = useCandidateStore()
const { upload } = useCloseupStore()

const teleprompterObject = ref({
  'Cover letter': '',
  CV: '',
  Skills: '',
})

const handleChange = (e: { [key: string]: string }) => {
  teleprompterObject.value = { ...teleprompterObject.value, ...e }
  // console.log(teleprompterObject.value)
}

const [saving, toggleSaving] = useToggle()

const save = async () => {
  toggleSaving(true)
  const payload = {
    candidateEmail: closeupDetails.value?.candidateEmail,
    coverLetterText: teleprompterObject.value['Cover letter'],
    cvText: teleprompterObject.value['CV'],
    skillText: teleprompterObject.value['Skills'],
  }

  await upload(payload)
  await getDetails()
  toggleSaving(false)
}
</script>
