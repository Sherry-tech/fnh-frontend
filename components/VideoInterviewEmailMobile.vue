<template>
  <!-- Mobile email step (screen 02). cameraSetup.vue shows it after the tech check instead of the
       VideoInterviewOptin modal, which desktop keeps: a full screen, errors only after leaving the field or
       tapping "Weiter", one primary button. Same rules and the same saveOptin() call as the modal. -->
  <form
    class="flex min-h-[calc(100dvh-6.5rem)] flex-col px-5 pb-5 text-surface-900"
    novalidate
    @submit.prevent="submit"
  >
    <button
      type="button"
      class="-ml-2 flex h-11 w-fit items-center gap-1 px-2 text-[15px] font-bold text-secondary-600"
      @click="emit('back')"
    >
      <BaseIcon class="text-xs ph-caret-left-bold" />
      {{ t('videoInterview.email.back') }}
    </button>

    <h1 class="mt-1 text-[26px] font-bold leading-8">{{ t('videoInterview.email.title') }}</h1>
    <p class="mt-2 text-base leading-6 text-surface-600">
      {{ t('videoInterview.email.body', { company: companyName }) }}
    </p>

    <label for="vi-email" class="mb-1.5 mt-6 text-sm font-bold leading-5">{{ t('videoInterview.email.label') }}</label>
    <input
      id="vi-email"
      v-model="email"
      type="email"
      inputmode="email"
      autocomplete="email"
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      enterkeyhint="go"
      :placeholder="t('videoInterview.email.placeholder')"
      :disabled="isLoggedIn"
      :aria-invalid="Boolean(emailError)"
      :aria-describedby="emailError ? 'vi-email-error' : undefined"
      class="h-[52px] w-full rounded-xl border-2 bg-white px-3.5 text-[17px] outline-none transition-colors placeholder:text-surface-400 focus:border-secondary-600 disabled:bg-surface-50 disabled:text-surface-600"
      :class="emailError ? 'border-red-700' : 'border-surface-200'"
      @blur="emailTouched = true"
    />
    <p v-if="emailError" id="vi-email-error" class="mt-1.5 text-sm leading-5 text-red-700">{{ emailError }}</p>
    <p v-if="isLoggedIn" class="mt-1.5 text-sm leading-5 text-surface-600">{{ t('videoInterview.email.loggedIn') }}</p>

    <label class="mt-5 flex cursor-pointer items-start gap-3">
      <input
        v-model="consent"
        type="checkbox"
        class="mt-px size-6 shrink-0 accent-secondary-600"
        :aria-invalid="Boolean(consentError)"
        :aria-describedby="consentError ? 'vi-consent-error' : undefined"
      />
      <i18n-t keypath="videoInterview.email.consent" tag="span" class="text-[15px] leading-[22px]">
        <template #link>
          <a :href="privacyUrl" target="_blank" rel="noopener" class="font-bold text-secondary-700 underline">
            {{ t('videoInterview.email.privacyLink') }}
          </a>
        </template>
      </i18n-t>
    </label>
    <p v-if="consentError" id="vi-consent-error" class="ml-9 mt-1 text-sm leading-5 text-red-700">
      {{ consentError }}
    </p>

    <button type="submit" class="mt-6" :class="PRIMARY_BUTTON" :disabled="submitting">
      <BaseIcon v-if="submitting" class="animate-spin text-sm prime-spinner" />
      {{ t('videoInterview.email.submit') }}
    </button>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const emit = defineEmits<{ back: [] }>()
const { t } = useI18n()
const { userEmail, isLoggedIn } = storeToRefs(useAuthStore())
const { jobcodeData } = storeToRefs(useJobcodeStore())
const { saveOptin } = useJobcodeStore()

// Orange fill with a label colour picked for contrast (useCIStyle sets --primary-contrast-color).
const PRIMARY_BUTTON =
  'flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary-500 text-[17px] font-bold text-[color:var(--primary-contrast-color,#111827)] transition-colors active:bg-primary-600 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-600'

const company = computed(() => jobcodeData.value?.company?.[0])
const companyName = computed(() => company.value?.compName ?? '')
// Same privacy link as VideoInterviewOptin.vue: the tenant's own page for CI tenants, else Find & Hire's.
const privacyUrl = computed(() =>
  company.value?.corporateIdentityStyle && company.value?.companyPrivacy
    ? company.value.companyPrivacy
    : 'https://find-hire.com/privacy-policy',
)

const email = ref('')
const consent = ref(false)
const emailTouched = ref(false)
const submitted = ref(false)
const submitting = ref(false)

// Logged-in candidates apply with their account address (the field is locked, as in the modal).
watch(
  userEmail,
  value => {
    if (value && !email.value) email.value = value
  },
  { immediate: true },
)

// Same rules as VideoInterviewOptin.vue's schema: required, valid email (yup), at most 50 characters.
const MAX_EMAIL_LENGTH = 50
const emailProblem = computed(() => {
  const value = email.value.trim()
  if (!value) return 'errorRequired'
  if (value.length > MAX_EMAIL_LENGTH) return 'errorTooLong'
  if (!yup.string().email().isValidSync(value)) return 'errorInvalid'
  return undefined
})
// Shown after leaving the field or tapping "Weiter", never on the first keystroke.
const emailError = computed(() =>
  (emailTouched.value || submitted.value) && emailProblem.value
    ? t(`videoInterview.email.${emailProblem.value}`)
    : undefined,
)
const consentError = computed(() =>
  submitted.value && !consent.value ? t('videoInterview.email.errorConsent') : undefined,
)

const submit = async () => {
  submitted.value = true
  const bookingId = jobcodeData.value?.Booking?.[0]?.bookingId
  if (emailProblem.value || !consent.value || submitting.value || bookingId === undefined) return
  submitting.value = true
  try {
    // On success saveOptin() starts the interview tracking and opens the questions.
    await saveOptin({ email: email.value.trim().toLowerCase(), bookingId })
  } catch (e) {
    console.error(e) // saveOptin() already shows the server's message as a toast; the candidate can retry.
  } finally {
    submitting.value = false
  }
}
</script>
