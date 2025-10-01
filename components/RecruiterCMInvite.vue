<template>
  <BaseDialog
    :visible="visible"
    :pt="dialogPassThrough"
    dismissableMask
    style="width: 90vw"
    header="Invite candidates to a video interview!"
  >
    <Loading v-if="loading" />
    <div v-else>
      <form @submit.prevent="sendInvites">
        <div v-for="(invite, index) in fields" :key="invite.key" class="mb-4">
          <div class="grid grid-cols-12 gap-x-4">
            <div class="col-span-3">
              <BaseInput :name="`invites[${index}].email`" label="Email" placeholder="Enter email" type="email" />
            </div>
            <div class="col-span-3">
              <BaseInput
                :name="`invites[${index}].firstName`"
                label="First Name"
                type="text"
                placeholder="Enter Firstname"
              />
            </div>
            <div class="col-span-3">
              <BaseInput
                :name="`invites[${index}].lastName`"
                label="Last Name"
                type="text"
                placeholder="Enter Lastname"
              />
            </div>
            <div class="col-span-2">
              <BaseSelect
                :name="`invites[${index}].template`"
                label="Template"
                option-value="value"
                placeholder="Select Email Template"
                :options="emailTemplates"
              />
            </div>
            <div class="col-span-1 flex items-end">
              <BaseIcon
                v-if="fields.length > 1"
                class="cursor-pointer text-2xl text-red-500 prime-trash"
                @click="remove(index)"
              />
            </div>
          </div>
        </div>

        <div class="mb-6">
          <button type="button" class="flex items-center gap-2 text-primary-500" @click="addAnother">
            <i class="pi pi-plus-circle" />
            <span>Add Another</span>
          </button>
        </div>

        <div class="flex justify-start gap-2 border-t pt-4">
          <BaseButton label="Cancel" @click="$emit('close')" />
          <BaseButton
            type="submit"
            label="Send Invitation"
            :disabled="!meta.valid"
            :loading="sending"
            severity="secondary"
          />
        </div>
      </form>

      <div class="mt-8">
        <h2 class="mb-4 text-xl font-semibold">Interview Overview Mask</h2>

        <BaseTable :table-data="inviteList.length ? inviteList[0].candidateList : []" :columns="tableColumns">
          <template #name="{ data }">
            <span class="ml-2">{{ data.firstName + ' ' + data.lastName }}</span>
          </template>
          <template #type="{ data }">
            <span class="ml-2">{{ getType(data) }}</span>
          </template>
          <template #status="{ data }">
            <div class="flex items-center justify-center">
              <BaseButton
                v-if="
                  data.requestAttemptList.length &&
                  !data.requestAttemptList[0].isGranted &&
                  !data.requestAttemptList[0].isRejected
                "
                severity="secondary"
                @click="grantPopup(data)"
              >
                {{ $t('Grant') }}
              </BaseButton>
              <BaseButton
                v-else-if="
                  !data.requestAttemptList.length &&
                  !data.status.includes('Email') &&
                  !data.sentReminder &&
                  !data.recruiterCancelled &&
                  !data.candidateCancelled &&
                  !data.interviewDone
                "
                type="text"
                @click="sendReminder(data, 'reminder')"
              >
                {{ $t('Send Reminder') }}
              </BaseButton>
              <span v-else>
                {{
                  data.requestAttemptList.length
                    ? data.requestAttemptList[0].isGranted
                      ? $t('Granted')
                      : $t('Declined')
                    : $t(data.status)
                }}
              </span>
            </div>
          </template>
          <template #options="{ data }">
            <div class="flex items-center justify-center gap-2">
              <BaseIcon
                v-if="!isCancelEnabled(data)"
                class="prime mr-3 cursor-pointer bg-red-500 prime-stop-circle"
                @click="isCancelEnabled(data) ? '' : cancelInvite(data)"
                v-tooltip.top="$t('Stop Invite')"
              />
              <BaseIcon
                v-if="data.recruiterCancelled && data.candidateCancelled && data.interviewDone && data.resentMail"
                class="prime mr-3 cursor-pointer prime-replay"
                v-tooltip="$t('Resend Invite')"
                @click="sendReminder(data, 'resend')"
              />
              <BaseIcon
                v-if="data.recruiterCancelled && data.candidateCancelled && data.interviewDone && data.resentMail"
                class="prime mr-3 cursor-pointer bg-green-500 prime-check"
                v-tooltip="$t('Invite sent already')"
              />
              <BaseIcon
                class="mr-3 cursor-pointer prime-trash"
                @click="deleteInvite(data)"
                v-tooltip="$t('Delete Invite')"
              />
            </div>
          </template>
        </BaseTable>
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import * as yup from 'yup'
import { useFieldArray, useForm } from 'vee-validate'
import type { InviteList, InviteListCandidate } from '~/ts/types/candidateManagement.types'
import dayjs from '#build/dayjs.imports.mjs'

const { t } = useI18n()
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
}>()

const emit = defineEmits(['close'])
const loading = ref<boolean>(false)
const sending = ref<boolean>(false)
const getType = (data: InviteList['candidateList'][0]) => {
  if (data.requestAttemptList.length) {
    const type = data.requestAttemptList[0].isAutomatic
      ? t('candidateManagement.automatic')
      : t('candidateManagement.manual')
    return type
  } else return t('candidateManagement.invitation')
}
const emailTemplates = ref([
  { label: t('German (Du)'), value: 'Deutsch (Du)' },
  { label: t('German (Sie)'), value: 'Deutsch (Sie)' },
  { label: t('English (Formal)'), value: 'English (Formal)' },
  { label: t('English (Informal)'), value: 'English (Informal)' },
])

const handleCloseButtonClick = () => emit('close')
const dialogPassThrough = { headerActions: { onClick: handleCloseButtonClick } }

const validationSchema = yup.object({
  invites: yup
    .array()
    .of(
      yup.object({
        email: yup.string().email('Invalid email').required('Email is required'),
        firstName: yup.string().required('First name is required'),
        lastName: yup.string().required('Last name is required'),
        template: yup.string().required('Template is required'),
      }),
    )
    .required(),
})

const deleteInvite = async (data: any) => {
  try {
    const confirmResponse = await confirm({
      title: 'Delete invite',
      message: 'Are you sure you want to delete this invite?',
    })
    if (confirmResponse.rejected) return
    await CMStore.deleteInvite(props.bookingId, data.candidateEmail)
    showSuccess({ message: 'Invitation deleted sucessfully' })
  } catch (e) {
    console.error(e)
  }
}

const grantPopup = async (data: any) => {
  const response = await confirm({
    type: 'warning',
    title: `Grant or Decline the candidate's request`,
    message: 'You can either grant or decline this request',
    acceptBtnLabel: 'Grant',
    rejectBtnLabel: 'Decline',
  })

  handleDecision(data, response.accepted ? 'granted' : 'rejected')
}

const handleDecision = async (data: any, decision: 'granted' | 'rejected') => {
  try {
    const payload = {
      candidateEmail: data.candidateEmail,
      bookingId: props.bookingId,
      isGranted: decision,
    }
    await CMStore.grantOrDeclineAttemptRequest(payload)
    showSuccess({ message: `Request has been ${decision} successfully` })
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
    showSuccess({ message: opt === 'reminder' ? 'Reminder sent sucessfully' : 'Invitation sent successfully' })
  } catch (e) {
    console.error(e)
  }
}

const { handleSubmit, meta, setFieldValue } = useForm({
  validationSchema,
  initialValues: {
    invites: [{ email: '', firstName: '', lastName: '', template: '' }],
  },
})

const { remove, push, fields } = useFieldArray('invites')

const addAnother = () => {
  push({ email: '', firstName: '', lastName: '', template: '' })
}

const isCancelEnabled = (data: InviteListCandidate) => {
  return data.recruiterCancelled || data.candidateCancelled || data.interviewDone
}

watch(
  () => props.visible,
  async newVal => {
    if (newVal) {
      if (!inviteList.value.length) {
        loading.value = true
        await getAppliedList()
        loading.value = false
      }
      intervalKey.value = setInterval(async () => {
        await getAppliedList()
      }, 10000)
    } else {
      if (intervalKey.value) {
        clearInterval(intervalKey.value)
      }
    }
  },
)

const getAppliedList = async () => {
  try {
    await CMStore.getInvitedCandidateList(props.bookingId)
  } catch (e) {
    console.error(e)
  }
}

const cancelInvite = async (data: InviteListCandidate) => {
  try {
    await CMStore.cancelInvite(props.bookingId, data.candidateEmail)
    showSuccess({ message: 'Invitation canceled successfully' })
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
          showError({ message: 'Interview done by the candidate' })
          throw new Error('Interview done by the candidate')
        }
        if (!sameCandidate.recruiterCancelled && !sameCandidate.candidateCancelled && !sameCandidate.interviewDone) {
          showError({ message: 'Interview already in progress' })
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
    showSuccess({ message: 'Invitations have been sent to the candidates.' })
    setFieldValue('invites', [{ email: '', firstName: '', lastName: '', template: '' }], false)
    getAppliedList()
    sending.value = false
  } catch (e) {
    console.error(e)
  }
})

const tableColumns = ref([
  { field: 'candidateEmail', header: 'Email' },
  { field: 'name', header: 'Name', template: true },
  { field: 'invitationDate', header: 'Invitation Date' },
  { field: 'message', header: 'Message' },
  { field: 'type', header: 'Type', template: true },
  { field: 'status', header: 'Status', template: true },
  { field: 'options', header: 'Options', template: true },
])
</script>
