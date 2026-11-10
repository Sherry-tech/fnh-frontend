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
                <span>{{ $t('CU.backToDashboard') }}</span>
              </div>
            </NuxtLink>
          </div>

          <div class="hidden flex-wrap items-center gap-4 md:flex">
            <BaseButton
              severity="secondary"
              class="leading-none"
              :label="$t('candidate.closeup.generateScript')"
              :loading="generating"
              :disabled="allVideosUploaded"
              @click="triggerFilePicker"
            />
            <BaseButton
              severity="secondary"
              class="leading-none"
              :label="$t('Save')"
              :loading="saving"
              :disabled="generating"
              @click="save"
            />
            <input
              ref="fileInput"
              type="file"
              accept="application/pdf"
              class="hidden"
              @change="onGenerateFileSelected"
            />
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
          :text="coverLetterText"
          :is-uploaded="!!closeupDetails?.metruVideoCoverLetter"
          :disabled="generating"
          @change="handleChange"
          @start="startTeleprompter"
        />
        <CandidateCloseupTeleprompterInput
          header="CV"
          :text="cvText"
          :is-uploaded="!!closeupDetails?.metruVideoCV"
          :disabled="generating"
          @change="handleChange"
          @start="startTeleprompter"
        />
        <CandidateCloseupTeleprompterInput
          header="Skills"
          :text="skillText"
          :is-uploaded="!!closeupDetails?.metruVideoSkills"
          :disabled="generating"
          @change="handleChange"
          @start="startTeleprompter"
        />
      </template>
    </BaseCard>

    <BaseCard>
      <template #content>
        <div class="flex items-center justify-between">
          <div class="flex w-2/3 items-center gap-4">
            <BaseSelect
              name="language"
              :placeholder="$t('CU.selectLanguage')"
              v-model="lang"
              :defaultValue="closeupDetails.evaluatedLanguage"
              option-value="value"
              :options="languageList"
            />
            <BaseSelect
              name="fieldOfActivity"
              :defaultValue="closeupDetails.evaluatedField"
              :placeholder="$t('CU.selectField')"
              v-model="field"
              option-value="value"
              :options="fieldsOfActivity"
            />
          </div>

          <div class="hidden flex-wrap items-center gap-4 md:flex">
            <BaseButton
              @click="evaluate"
              severity="secondary"
              class="leading-none"
              :disabled="isAnalyseDisabled || isEvaluationCompleted"
              >{{ $t('CU.analyse') }}</BaseButton
            >
            <CandidateCloseupInfoVideo video-name="closeup-precire-video" />
          </div>
        </div>
      </template>
    </BaseCard>

    <BaseCard>
      <template #content>
        <PrecireAnalysis :chartData="data" :category="computedFieldOfActivity" :tooltip="false">
          <template #wrapper>
            <div
              v-if="notEvaluated || loading"
              class="absolute right-0 top-0 z-[100] flex h-full w-full items-center justify-center bg-gradient-to-l from-[#b9bcc0] via-[#b9bcc078] to-transparent p-3 text-center backdrop-blur-sm"
            >
              <h1 v-if="!loading" class="bg-transparent text-3xl font-semibold text-black">
                {{ $t('CU.perfectWithAI') }}
              </h1>
              <h1 v-else class="bg-transparent text-3xl font-semibold text-black">
                {{ $t('candidate.closeup.evaluating') }}
                <i class="pi pi-spin pi-spinner-dotted mt-3 !block" style="font-size: 2rem"></i>
              </h1>
            </div>
            <div
              v-if="hasEvaluatedFreePrecire"
              class="absolute right-0 top-0 z-[100] h-full w-[80%] bg-gradient-to-l from-[#b9bcc0] via-[#b9bcc078] to-transparent backdrop-blur-sm"
            ></div>
            <div
              v-if="hasEvaluatedFreePrecire"
              class="absolute bottom-5 left-1/2 z-[100] -translate-x-1/2 text-center text-2xl font-semibold"
            >
              {{ $t('CU.buyCloseUpAI') }}
            </div>
            <BaseButton
              v-if="hasEvaluatedFreePrecire"
              size="large"
              class="absolute right-3 top-3 z-[100]"
              :label="$t('CU.unlockNow')"
              icon="pi pi-lock"
              iconPos="right"
              @click="showDialog = true"
            />
            <BaseDialog
              v-model:visible="showDialog"
              :style="{ width: '50vw' }"
              :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
            >
              <div class="p-4 text-center">
                <div class="mb-4 flex justify-center">
                  <BaseIcon class="prime text-6xl text-secondary-500 prime-info-circle" />
                </div>
                <h2 class="mb-4 text-2xl font-semibold">{{ $t('CU.fullAIAnalysis') }}</h2>
                <!-- eslint-disable-next-line vue/no-v-html -->
                <p class="mb-4" v-html="$t('candidate.closeup.premiumInfo')" />
                <p class="mb-6">{{ $t('candidate.closeup.premiumShop') }}</p>
                <div class="flex justify-center">
                  <BaseButton severity="secondary" :label="$t('global.buttons.ok')" @click="showDialog = false" />
                </div>
              </div>
            </BaseDialog>
          </template>
        </PrecireAnalysis>
      </template>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
import capitalizeFirstLetter from '~/utils/capatalise'

const { t, locale } = useI18n()
const router = useRouter()

const languageList = [
  { label: t('German'), value: 'German' },
  { label: t('English'), value: 'English' },
]

const { fieldsOfActivity } = useFieldsOfActivity()
const { closeupDetails, candidateDetails } = storeToRefs(useCandidateStore())
const { getDetails } = useCandidateStore()
const dummyPrecire = useDummyPrecire()
const lang = ref(closeupDetails.value?.evaluatedLanguage || '')
const field = ref(closeupDetails.value?.evaluatedField || '')
const loading = ref(false)
const { upload, evaluatePrecire } = useCloseupStore()
const { confirm } = useConfirm()
const teleprompterObject = ref({
  'Cover letter': '',
  CV: '',
  Skills: '',
})

const coverLetterText = ref(closeupDetails.value?.coverLetterText || '')
const cvText = ref(closeupDetails.value?.cvText || '')
const skillText = ref(closeupDetails.value?.skillText || '')

const fileInput = ref<HTMLInputElement | null>(null)
const { generateFromFile, generating } = useVideoScript()
const { showWarning: showGenWarning, showSuccess: showGenSuccess } = useMetruToast()

watch(closeupDetails, newVal => {
  if (newVal) {
    lang.value = newVal.evaluatedLanguage
    field.value = newVal.evaluatedField
    coverLetterText.value = newVal.coverLetterText || ''
    cvText.value = newVal.cvText || ''
    skillText.value = newVal.skillText || ''
  }
})

// Generated scripts only land in empty slots, so there's nothing to generate once every video is uploaded
const allVideosUploaded = computed(
  () =>
    !!closeupDetails.value?.metruVideoCoverLetter &&
    !!closeupDetails.value?.metruVideoCV &&
    !!closeupDetails.value?.metruVideoSkills,
)

const triggerFilePicker = () => {
  if (allVideosUploaded.value) return
  if (fileInput.value) fileInput.value.value = ''
  fileInput.value?.click()
}

const onGenerateFileSelected = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  if (file.type !== 'application/pdf') {
    showGenWarning({ message: t('candidate.closeup.selectPdfFile') })
    return
  }
  const content = await generateFromFile(file, locale.value)
  if (!content) return
  coverLetterText.value = content.cover_letter || ''
  cvText.value = content.cv || ''
  skillText.value = content.skills || ''
  teleprompterObject.value = {
    'Cover letter': coverLetterText.value,
    CV: cvText.value,
    Skills: skillText.value,
  }
  try {
    await upload({
      candidateEmail: candidateDetails.value?.userEmail,
      coverLetterText: coverLetterText.value,
      cvText: cvText.value,
      skillText: skillText.value,
    })
  } catch (e) {
    console.error(e)
  }
  showGenSuccess({ message: t('candidate.closeup.scriptGenerated') })
}

const startTeleprompter = async ({
  header,
  text,
}: {
  header: 'Cover letter' | 'CV' | 'Skills'
  text: string
}) => {
  teleprompterObject.value = { ...teleprompterObject.value, [header]: text }
  try {
    await upload({
      candidateEmail: candidateDetails.value?.userEmail,
      coverLetterText: teleprompterObject.value['Cover letter'],
      cvText: teleprompterObject.value['CV'],
      skillText: teleprompterObject.value['Skills'],
    })
  } catch (e) {
    console.error(e)
    return
  }
  router.push(`/teleprompter?script=${header}`)
}

const handleChange = (e: { [key: string]: string }) => {
  teleprompterObject.value = { ...teleprompterObject.value, ...e }
}

const computedFieldOfActivity = computed(() => {
  const aiField = closeupDetails.value?.evaluatedField || ''
  if (aiField.includes('/')) {
    return capitalizeFirstLetter(aiField.split('/')[0].trim())
  } else if (aiField.includes(' ')) {
    const words = aiField.split(' ').map(word => capitalizeFirstLetter(word.trim()))
    return words.join(' ')
  } else {
    return capitalizeFirstLetter(aiField)
  }
})

const mappedEvaluation = computed(() => {
  return closeupDetails.value?.evaluatedResult.length
    ? closeupDetails.value.evaluatedResult.map(val => ({
        slNo: val.slNo,
        results: val.keyName,
        resultDetails: [
          {
            score: val.score,
            percentile: val.percentile,
          },
        ],
      }))
    : []
})

const singleEvaluation = computed(() => {
  return (
    !closeupDetails.value?.closeUpEnrollType ||
    closeupDetails.value?.closeUpEnrollType !== 'Premium' ||
    (closeupDetails.value?.closeUpEnrollType === 'Premium' && closeupDetails.value?.evaluatedCount === 0)
  )
})

const isAnalyseDisabled = computed(() => {
  const hasValues = Object.values(teleprompterObject.value).some(v => v && v.trim() !== '')
  return !(hasValues && lang.value && field.value)
})

const [saving, toggleSaving] = useToggle()
const attempts = computed(() => {
  return !closeupDetails.value?.evaluatedCount ? 3 : 3 - closeupDetails.value.evaluatedCount
})
const notEvaluated = computed(() => {
  return !closeupDetails.value?.evaluatedResult.length || !closeupDetails.value.evaluatedResult
})

const hasEvaluatedFreePrecire = computed(() => {
  return !notEvaluated.value && closeupDetails.value?.evaluatedResult.length && singleEvaluation.value
})

const isEvaluationCompleted = computed(() => {
  return (
    (closeupDetails.value?.evaluatedCount === 1 && singleEvaluation.value) ||
    (!singleEvaluation.value && closeupDetails.value?.evaluatedCount === 3)
  )
})

const data = computed(() => {
  const precireData = mappedEvaluation.value.length ? mappedEvaluation.value : dummyPrecire
  if (hasEvaluatedFreePrecire.value) {
    const dummyData = Array(24)
      .fill(0)
      .map(ele => {
        return {
          slNo: 1,
          results: '',
          resultDetails: [
            {
              score: 0,
              percentile: Math.round(10 + Math.random() * 90),
            },
          ],
        }
      })

    return [...precireData.slice(0, 5), ...dummyData]
  }
  return precireData
})

const evaluate = async () => {
  try {
    const res = await confirm({
      message:
        singleEvaluation.value && closeupDetails.value?.closeUpEnrollType !== 'Premium'
          ? t('CU.startAIAnalysis')
          : `${t('CU.startCompleteAI')} \n${t('candidate.closeup.attemptsLeft', attempts.value)}`,
    })
    if (res.rejected) return

    let evaluatedText = Object.values(teleprompterObject.value).join(' ')
    evaluatedText = removeEscapeSeq(evaluatedText)
    const payload = {
      candidateEmail: candidateDetails.value?.userEmail,
      coverLetterText: teleprompterObject.value['Cover letter'],
      cvText: teleprompterObject.value['CV'],
      skillText: teleprompterObject.value['Skills'],
      evaluatedField: field.value,
      evaluatedLanguage: lang.value,
    }
    loading.value = true
    await upload(payload)
    await evaluatePrecire(evaluatedText)
    setTimeout(async () => {
      await getDetails()
      loading.value = false
    }, 5000)
  } catch (e) {
    loading.value = false
    console.error(e)
  }
}

const showDialog = ref(false)

const removeEscapeSeq = (str: string) => {
  let newStr = str.replace(/[\r\n]/gm, '')
  return newStr
}

const save = async () => {
  toggleSaving(true)
  const payload = {
    candidateEmail: candidateDetails.value?.userEmail,
    coverLetterText: teleprompterObject.value['Cover letter'],
    cvText: teleprompterObject.value['CV'],
    skillText: teleprompterObject.value['Skills'],
  }

  await upload(payload)
  await getDetails()
  toggleSaving(false)
}
</script>
