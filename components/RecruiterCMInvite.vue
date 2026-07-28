<template>
  <BaseDialog
    :visible="visible"
    :pt="dialogPassThrough"
    dismissableMask
    style="width: 90vw"
    :header="$t('candidateManagement.inviteCandidatesTitle')"
  >
    <Loading v-if="loading" />
    <div v-else>
      <form @submit.prevent="sendInvites">
        <div v-for="(invite, index) in fields" :key="invite.key" class="mb-4">
          <div class="grid grid-cols-12 gap-x-4">
            <div class="col-span-3">
              <BaseInput
                :name="`invites[${index}].email`"
                :label="$t('candidateManagement.emailLabel')"
                :placeholder="$t('candidateManagement.emailPlaceholder')"
                type="email"
                :readonly="!!route.query.email"
              />
            </div>
            <div class="col-span-3">
              <BaseInput
                :name="`invites[${index}].firstName`"
                :label="$t('candidateManagement.firstNameLabel')"
                type="text"
                :placeholder="$t('candidateManagement.firstNamePlaceholder')"
              />
            </div>
            <div class="col-span-3">
              <BaseInput
                :name="`invites[${index}].lastName`"
                :label="$t('candidateManagement.lastNameLabel')"
                type="text"
                :placeholder="$t('candidateManagement.lastNamePlaceholder')"
              />
            </div>
            <div class="col-span-2">
              <BaseSelect
                :name="`invites[${index}].template`"
                :label="$t('candidateManagement.templateLabel')"
                option-value="value"
                :placeholder="$t('candidateManagement.templatePlaceholder')"
                :options="emailTemplates"
              />
            </div>
            <div class="col-span-1 flex items-end">
              <BaseIcon
                v-if="fields.length > 1 && !route.query.email"
                class="cursor-pointer text-2xl text-red-500 prime-trash"
                @click="remove(index)"
              />
            </div>
          </div>
        </div>

        <div class="mb-6">
          <button
            v-if="!route.query.email"
            type="button"
            class="flex items-center gap-2 text-primary-500"
            @click="addAnother"
          >
            <i class="pi pi-plus-circle" />
            <span>{{ $t('candidateManagement.addAnother') }}</span>
          </button>
        </div>

        <div class="flex justify-start gap-2 border-t pt-4">
          <BaseButton :label="$t('global.general.cancel')" @click="$emit('close')" />
          <BaseButton
            type="submit"
            :label="$t('candidateManagement.sendInvitation')"
            :disabled="!meta.valid"
            :loading="sending"
            severity="secondary"
          />
        </div>
      </form>

      <div class="mt-8">
        <h2 class="mb-4 text-xl font-semibold">{{ $t('candidateManagement.interviewOverview') }}</h2>

        <BaseTable :table-data="flattenedRows" :columns="tableColumns">
          <template #name="{ data }">
            <span class="ml-2">{{ data.firstName + ' ' + data.lastName }}</span>
          </template>
          <template #type="{ data }">
            <span class="ml-2">{{ getType(data) }}</span>
          </template>
          <template #status="{ data }">
            <div class="flex items-center justify-center">
              <BaseButton
                v-if="data.attempt && !data.attempt.isGranted && !data.attempt.isRejected"
                severity="secondary"
                @click="grantPopup(data)"
              >
                {{ $t('candidateManagement.grant') }}
              </BaseButton>
              <BaseButton
                v-else-if="
                  !data.attempt &&
                  !data.status.includes('Email') &&
                  !data.sentReminder &&
                  !data.recruiterCancelled &&
                  !data.candidateCancelled &&
                  !data.interviewDone
                "
                type="text"
                @click="sendReminder(data, 'reminder')"
              >
                {{ $t('candidateManagement.sendReminder') }}
              </BaseButton>
              <span v-else>
                {{
                  data.attempt
                    ? data.attempt.isGranted
                      ? $t('candidateManagement.granted')
                      : $t('candidateManagement.declined')
                    : $t(data.status)
                }}
              </span>
            </div>
          </template>
          <template #options="{ data }">
            <div class="flex items-center justify-center gap-2">
              <BaseIcon
                v-if="!isCancelEnabled(data) && !data.attempt"
                class="prime mr-3 cursor-pointer bg-red-500 prime-stop-circle"
                @click="cancelInvite(data)"
                v-tooltip.top="$t('candidateManagement.stopInvite')"
              />
              <BaseIcon
                v-if="
                  data.isLastForCandidate &&
                  data.recruiterCancelled &&
                  data.candidateCancelled &&
                  data.interviewDone &&
                  data.resentMail
                "
                class="prime mr-3 cursor-pointer prime-replay"
                v-tooltip="$t('candidateManagement.resendInvite')"
                @click="sendReminder(data, 'resend')"
              />
              <BaseIcon
                v-if="
                  data.isLastForCandidate &&
                  data.recruiterCancelled &&
                  data.candidateCancelled &&
                  data.interviewDone &&
                  data.resentMail
                "
                class="prime mr-3 cursor-pointer bg-green-500 prime-check"
                v-tooltip="$t('candidateManagement.inviteSentAlready')"
              />
              <BaseIcon
                v-if="data.isLastForCandidate"
                class="mr-3 cursor-pointer prime-trash"
                @click="deleteInvite(data)"
                v-tooltip="$t('global.general.delete')"
              />
            </div>
          </template>
        </BaseTable>
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import * as yup from 'yup'
import { useFieldArray, useForm } from 'vee-validate'
import type { InviteList, InviteListCandidate } from '~/ts/types/candidateManagement.types'
import dayjs from '#build/dayjs.imports.mjs'
import { useRoute } from 'vue-router'

const { t } = useI18n()
const route = useRoute()
const intervalKey = ref<NodeJS.Timeout>()
const CMStore = useCandidateManagementStore()
const { inviteList } = storeToRefs(CMStore)
const { showError, showSuccess } = useMetruToast()
const { confirm } = useConfirm()

const props = defineProps<{
  visible: boolean
  bookingId: string
  jobcodeId: string
  jobTitle: string
  candidateData?: { email: string; firstName: string; lastName: string } | null
}>()

const emit = defineEmits(['close'])
const loading = ref<boolean>(false)
const sending = ref<boolean>(false)
const flattenedRows = computed(() => {
  const candidates = inviteList.value[0]?.candidateList ?? []
  const rows: any[] = []
  candidates.forEach(candidate => {
    const attempts = candidate.requestAttemptList ?? []
    if (!attempts.length) {
      rows.push({ ...candidate, attempt: null, attemptIndex: -1, isLastForCandidate: true })
      return
    }
    attempts.forEach((attempt, idx) => {
      const attemptDateISO = attempt.requestDate?.$date
      rows.push({
        ...candidate,
        attempt,
        attemptIndex: idx,
        isLastForCandidate: idx === attempts.length - 1,
        invitationDate: attemptDateISO ? dayjs(attemptDateISO).format('YYYY-MM-DD') : candidate.invitationDate,
        message: attempt.requestMessage || '',
      })
    })
  })
  return rows
})

const getType = (data: any) => {
  if (data.attempt) {
    return data.attempt.isAutomatic ? t('candidateManagement.automatic') : t('candidateManagement.manual')
  }
  return t('candidateManagement.invitation')
}
const emailTemplates = ref([
  { label: t('candidateManagement.germanDu'), value: 'Deutsch (Du)' },
  { label: t('candidateManagement.germanSie'), value: 'Deutsch (Sie)' },
  { label: t('candidateManagement.englishFormal'), value: 'English (Formal)' },
  { label: t('candidateManagement.englishInformal'), value: 'English (Informal)' },
])

const handleCloseButtonClick = () => emit('close')
const dialogPassThrough = { headerActions: { onClick: handleCloseButtonClick } }

const validationSchema = yup.object({
  invites: yup
    .array()
    .of(
      yup.object({
        email: yup
          .string()
          .email(t('candidateManagement.invalidEmail'))
          .required(t('candidateManagement.emailRequired')),
        firstName: yup.string().required(t('candidateManagement.firstNameRequired')),
        lastName: yup.string().required(t('candidateManagement.lastNameRequired')),
        template: yup.string().required(t('candidateManagement.templateRequired')),
      }),
    )
    .required(),
})

const deleteInvite = async (data: any) => {
  try {
    const confirmResponse = await confirm({
      title: t('candidateManagement.deleteInviteTitle'),
      message: t('candidateManagement.deleteInviteMessage'),
    })
    if (confirmResponse.rejected) return
    await CMStore.deleteInvite(props.bookingId, data.candidateEmail)
    showSuccess({ message: t('candidateManagement.invitationDeleted') })
  } catch (e) {
    console.error(e)
  }
}

const grantPopup = async (data: any) => {
  const response = await confirm({
    type: 'warning',
    title: t('candidateManagement.grantOrDeclineTitle'),
    message: t('candidateManagement.grantOrDeclineMessage'),
    acceptBtnLabel: t('candidateManagement.grantLabel'),
    rejectBtnLabel: t('candidateManagement.declineLabel'),
  })

  handleDecision(data, response.accepted ? 'granted' : 'rejected')
}

const handleDecision = async (data: any, decision: 'granted' | 'rejected') => {
  try {
    const payload = {
      candidateEmail: data.candidateEmail,
      bookingId: Number(props.bookingId),
      isGranted: decision === 'granted' ? true : false,
    }
    await CMStore.grantOrDeclineAttemptRequest(payload)
    showSuccess({ message: t('candidateManagement.requestDecisionSuccess', { decision }) })
  } catch (e) {
    console.error(e)
  }
}

const sendReminder = async (data: any, opt: 'reminder' | 'resend') => {
  try {
    const emailNumber = data.emailSent[data.emailSent.length - 1].emailNumber
    const payload = {
      candidateEmail: data.userEmail,
      emailNumber: opt === 'reminder' ? 4 : emailNumber || 1,
      bookingId: props.bookingId,
      jobTitle: props.jobTitle,
    }
    await CMStore.sendReminder(payload)
    showSuccess({
      message: opt === 'reminder' ? t('candidateManagement.reminderSent') : t('candidateManagement.invitationSent'),
    })
  } catch (e) {
    console.error(e)
  }
}

const { handleSubmit, meta, setFieldValue } = useForm({
  validationSchema,
  initialValues: {
    invites: [
      {
        email: props.candidateData?.email || '',
        firstName: props.candidateData?.firstName || '',
        lastName: props.candidateData?.lastName || '',
        template: '',
      },
    ],
  },
})

const { remove, push, fields } = useFieldArray('invites')

watchEffect(() => {
  if (route.query.email && typeof route.query.email === 'string') {
    setFieldValue('invites.0.email', route.query.email)
  }
})

const addAnother = () => {
  push({ email: '', firstName: '', lastName: '', template: '' })
}

const isCancelEnabled = (data: InviteListCandidate) => {
  return data.recruiterCancelled || data.candidateCancelled || data.interviewDone
}

const getAppliedList = async () => {
  try {
    await CMStore.getInvitedCandidateList(props.bookingId)
  } catch (e) {
    console.error(e)
  }
}

// Stop the polling timer. Idempotent — safe to call from the watch, on close,
// and on unmount.
const stopPolling = () => {
  if (intervalKey.value) {
    clearInterval(intervalKey.value)
    intervalKey.value = undefined
  }
}

watch(
  () => props.visible,
  async newVal => {
    // Always tear down any existing poller first so we can never end up with
    // more than one timer writing to the shared `inviteList` ref.
    stopPolling()
    if (newVal) {
      // BaseDialog unmounts its slot content on close, which unregisters the
      // vee-validate fields and empties the `invites` field array. Re-seed a
      // default row on open so the input fields always reappear (otherwise only
      // "Add Another" shows until the user clicks it).
      if (!fields.value.length) {
        push({
          // Mirror `initialValues` + the `route.query.email` watchEffect below —
          // the email input is readonly whenever that query param is set, so the
          // re-seeded row must carry it or it would render readonly-and-empty.
          email: (typeof route.query.email === 'string' && route.query.email) || props.candidateData?.email || '',
          firstName: props.candidateData?.firstName || '',
          lastName: props.candidateData?.lastName || '',
          template: '',
        })
      }
      // inviteList is a store-level ref shared across all bookingIds. Reset it
      // on every open so a previous JC's rows can't leak into the current JC's
      // dialog while the new fetch is in flight.
      inviteList.value = []
      loading.value = true
      await getAppliedList()
      loading.value = false
      intervalKey.value = setInterval(async () => {
        await getAppliedList()
      }, 10000)
    }
  },
  { immediate: true },
)

// When the dialog is mounted via `v-if` (e.g. from JCInvite), closing it unmounts
// the component without the visibility watcher firing its cleanup branch — clear
// the timer here so the poller can't leak and keep overwriting `inviteList`.
onBeforeUnmount(() => {
  stopPolling()
})

const cancelInvite = async (data: InviteListCandidate) => {
  try {
    await CMStore.cancelInvite(props.bookingId, data.candidateEmail)
    showSuccess({ message: t('candidateManagement.invitationCanceled') })
    await getAppliedList()
  } catch (e) {
    console.error(e)
  }
}

const sendInvites = handleSubmit(async values => {
  const validInvitees: {
    candidateEmail: string
    firstName: string
    lastName: string
    invitationDate: any
    emailTemplateType: string
    status: string
  }[] = []
  try {
    values.invites.forEach(invitee => {
      const sameCandidate = inviteList.value[0]?.candidateList.find(invites => invites.candidateEmail === invitee.email)

      if (sameCandidate) {
        if (sameCandidate.interviewDone) {
          showError({ message: t('candidateManagement.interviewDone') })
          throw new Error('Interview done by the candidate')
        }
        if (!sameCandidate.recruiterCancelled && !sameCandidate.candidateCancelled && !sameCandidate.interviewDone) {
          showError({ message: t('candidateManagement.interviewInProgress') })
          throw new Error('Interview already in progress')
        }
        if (sameCandidate.recruiterCancelled || sameCandidate.candidateCancelled) {
          validInvitees.push({
            candidateEmail: invitee.email,
            firstName: invitee.firstName,
            lastName: invitee.lastName,
            invitationDate: dayjs(new Date().toLocaleDateString()),
            emailTemplateType: invitee.template,
            status: 'Email 1',
          })
        }
      } else {
        validInvitees.push({
          candidateEmail: invitee.email,
          firstName: invitee.firstName,
          lastName: invitee.lastName,
          invitationDate: dayjs(new Date().toLocaleDateString()),
          emailTemplateType: invitee.template,
          status: 'Email 1',
        })
      }
    })

    const payload = {
      candidateList: validInvitees,
      bookingId: props.bookingId,
      jobCodeId: props.jobcodeId,
      serverRoute: `${useRuntimeConfig().public.apiUrl}/job-interview`,
    }
    console.log('payload', payload)
    sending.value = true
    await CMStore.inviteCandidateToJob(payload)
    showSuccess({ message: t('candidateManagement.invitationsSent') })
    setFieldValue('invites', [{ email: '', firstName: '', lastName: '', template: '' }], false)
    getAppliedList()
    sending.value = false
  } catch (e) {
    console.error(e)
  }
})

const tableColumns = computed(() => [
  { field: 'candidateEmail', header: t('candidateManagement.emailLabel') },
  { field: 'name', header: t('candidateManagement.name'), template: true },
  { field: 'invitationDate', header: t('candidateManagement.invitationDate') },
  { field: 'message', header: t('candidateManagement.message') },
  { field: 'type', header: t('candidateManagement.type'), template: true },
  { field: 'status', header: t('candidateManagement.status'), template: true },
  { field: 'options', header: t('candidateManagement.options'), template: true },
])
</script>
