<template>
  <div v-if="!candidateDetails" class="flex items-center justify-center">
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
            <BaseButton severity="secondary" class="leading-none">Save</BaseButton>
          </div>
        </div>
      </template>
    </BaseCard>

    <BaseCard>
      <template #content>
        <div class="flex justify-end">
          <CandidateCloseupInfoVideo />
        </div>
        <CandidateCloseupTeleprompterInput
          header="Cover letter"
          :text="closeupDetails?.coverLetterText"
          :is-uploaded="!!closeupDetails?.metruVideoCoverLetter"
        />
        <CandidateCloseupTeleprompterInput
          header="CV"
          :text="closeupDetails?.cvText"
          :is-uploaded="!!closeupDetails?.metruVideoCV"
        />
        <CandidateCloseupTeleprompterInput
          header="Skills"
          :text="closeupDetails?.skillText"
          :is-uploaded="!!closeupDetails?.metruVideoSkills"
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
            <CandidateCloseupInfoVideo />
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
// const candidateStore = useCandidateStore()
const { languageList } = useLanguageList()
const { fieldsOfActivity } = useFieldsOfActivity()
const { candidateDetails, closeupDetails } = storeToRefs(useCandidateStore())
</script>
