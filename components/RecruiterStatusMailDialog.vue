<template>
  <BaseDialog
    :visible="visible"
    modal
    :closable="false"
    :draggable="false"
    :style="{ width: '760px' }"
    :breakpoints="{ '1199px': '80vw', '575px': '95vw' }"
    @update:visible="(value: boolean) => !value && cancel()"
  >
    <div class="flex flex-col gap-5 px-2 pb-2 text-left">
      <div>
        <h2 class="text-xl font-bold text-surface-800">
          {{ t('candidateManagement.statusMail.title', { status: statusLabel }) }}
        </h2>
        <p class="mt-1 text-sm text-surface-500">{{ t('candidateManagement.statusMail.subtitle') }}</p>
      </div>

      <!-- Loading: the backend detects the interview language, which can take a few seconds. -->
      <div v-if="loading" class="flex flex-col gap-3" data-test="status-mail-loading">
        <p class="flex items-center gap-2 text-sm text-surface-600">
          <i class="iconify animate-spin prime-spinner" />
          {{ t('candidateManagement.statusMail.loading') }}
        </p>
        <BaseSkeleton height="2.5rem" />
        <BaseSkeleton height="16rem" />
      </div>

      <div v-else-if="loadFailed" class="flex flex-col items-center gap-4 py-6 text-center">
        <p class="text-surface-700">{{ t('candidateManagement.statusMail.loadError') }}</p>
        <BaseButton :label="t('candidateManagement.statusMail.retry')" severity="secondary" @click="load" />
      </div>

      <template v-else-if="preview">
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-surface-50 p-4 text-sm">
          <dt class="font-semibold text-surface-600">{{ t('candidateManagement.statusMail.to') }}</dt>
          <dd class="break-all text-surface-800">{{ preview.to }}</dd>
          <dt class="font-semibold text-surface-600">{{ t('candidateManagement.statusMail.from') }}</dt>
          <dd class="break-all text-surface-800">
            {{ preview.fromName ? `${preview.fromName} <${preview.fromEmail}>` : preview.fromEmail }}
          </dd>
          <template v-if="preview.replyTo">
            <dt class="font-semibold text-surface-600">{{ t('candidateManagement.statusMail.replyTo') }}</dt>
            <dd class="break-all text-surface-800">{{ preview.replyTo }}</dd>
          </template>
          <p v-if="preview.bccCount > 0" class="col-span-2 mt-1 text-surface-500">
            {{ t('candidateManagement.statusMail.copies', { count: preview.bccCount }, preview.bccCount) }}
          </p>
        </dl>

        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm font-semibold text-surface-600">{{ t('candidateManagement.statusMail.language') }}</span>
          <PrimeSelectButton
            v-model="language"
            :options="languageOptions"
            optionLabel="label"
            optionValue="value"
            :allowEmpty="false"
          />
          <span class="text-xs text-surface-500">
            {{
              t('candidateManagement.statusMail.detected', {
                language: languageName(preview.language),
              })
            }}
          </span>
        </div>

        <div class="flex flex-col gap-1">
          <label for="status-mail-subject" class="text-sm font-semibold text-surface-700">
            {{ t('candidateManagement.statusMail.subject') }}
          </label>
          <PrimeInputText
            id="status-mail-subject"
            v-model="current.subject"
            class="w-full"
            :maxlength="STATUS_MAIL_MAX_SUBJECT"
            :invalid="subjectEmpty"
          />
          <small v-if="subjectEmpty" class="text-red-400">{{
            t('candidateManagement.statusMail.subjectRequired')
          }}</small>
        </div>

        <div class="flex flex-col gap-1">
          <div class="flex items-end justify-between gap-2">
            <label for="status-mail-body" class="text-sm font-semibold text-surface-700">
              {{ t('candidateManagement.statusMail.body') }}
            </label>
            <button
              type="button"
              class="text-sm text-secondary-600 underline hover:text-secondary-700 disabled:no-underline disabled:opacity-50"
              :disabled="!isEdited"
              @click="resetCurrent"
            >
              {{ t('candidateManagement.statusMail.reset') }}
            </button>
          </div>
          <PrimeTextarea
            id="status-mail-body"
            v-model="current.body"
            class="w-full font-[inherit] text-sm leading-relaxed"
            rows="14"
            :maxlength="STATUS_MAIL_MAX_BODY"
            :invalid="bodyEmpty"
          />
          <div class="flex justify-between gap-2 text-xs text-surface-500">
            <span>{{ t('candidateManagement.statusMail.frameNote') }}</span>
            <span class="shrink-0">{{ current.body.length }} / {{ STATUS_MAIL_MAX_BODY }}</span>
          </div>
          <small v-if="bodyEmpty" class="text-red-400">{{ t('candidateManagement.statusMail.bodyRequired') }}</small>
        </div>
      </template>

      <div class="flex flex-wrap justify-end gap-3 pt-2">
        <BaseButton :label="t('candidateManagement.statusCancel')" severity="secondary" outlined @click="cancel" />
        <BaseButton
          :label="t('candidateManagement.statusMail.send')"
          :disabled="!canSend"
          data-test="status-mail-send"
          @click="send"
        />
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { STATUS_MAIL_MAX_BODY, STATUS_MAIL_MAX_SUBJECT } from '~/ts/types/candidateManagement.types'
import type {
  StatusMailChoice,
  StatusMailDraft,
  StatusMailLanguage,
  StatusMailPreview,
  StatusMailPreviewPayload,
} from '~/ts/types/candidateManagement.types'

const props = defineProps<{
  visible: boolean
  // Translated name of the new status, for the title.
  statusLabel: string
  // What to preview; the dialog loads the draft whenever it opens.
  request: StatusMailPreviewPayload | null
}>()

const emit = defineEmits<{
  send: [mail: StatusMailChoice]
  cancel: []
}>()

const { t } = useI18n()
const candidateManagementStore = useCandidateManagementStore()

const loading = ref(false)
const loadFailed = ref(false)
const preview = ref<StatusMailPreview | null>(null)
const language = ref<StatusMailLanguage>('en')
// The recruiter's edits, kept per language so switching back and forth loses nothing.
const edits = reactive<Record<StatusMailLanguage, StatusMailDraft>>({
  en: { subject: '', body: '' },
  de: { subject: '', body: '' },
})

const current = computed(() => edits[language.value])
const subjectEmpty = computed(() => !!preview.value && current.value.subject.trim() === '')
const bodyEmpty = computed(() => !!preview.value && current.value.body.trim() === '')
const isEdited = computed(() => {
  const draft = preview.value?.drafts[language.value]
  return !!draft && (draft.subject !== current.value.subject || draft.body !== current.value.body)
})
const canSend = computed(() => !loading.value && !!preview.value && !subjectEmpty.value && !bodyEmpty.value)

const languageName = (lang: StatusMailLanguage) => t(`candidateManagement.statusMail.languages.${lang}`)
const languageOptions = computed(() => (['de', 'en'] as const).map(value => ({ value, label: languageName(value) })))

// Ignores a slow answer that arrives after the dialog was closed or reopened.
let loadId = 0
async function load() {
  if (!props.request) return
  const id = ++loadId
  loading.value = true
  loadFailed.value = false
  preview.value = null
  try {
    const result = await candidateManagementStore.getStatusMailPreview(props.request)
    if (id !== loadId) return
    preview.value = result
    edits.en = { ...result.drafts.en }
    edits.de = { ...result.drafts.de }
    language.value = result.language
  } catch (e) {
    if (id !== loadId) return
    loadFailed.value = true
    console.error(e)
  } finally {
    if (id === loadId) loading.value = false
  }
}

watch(
  () => props.visible,
  visible => {
    if (visible) load()
    else loadId++
  },
  { immediate: true },
)

function resetCurrent() {
  const draft = preview.value?.drafts[language.value]
  if (draft) edits[language.value] = { ...draft }
}

function send() {
  if (!canSend.value) return
  emit('send', {
    subject: current.value.subject.trim(),
    body: current.value.body.trim(),
    language: language.value,
  })
}

function cancel() {
  emit('cancel')
}
</script>
