<template>
  <BaseSection :title="$t('recruiter.settings.userManagement')" border>
    <template #icons>
      <BaseButton :label="$t('recruiter.settings.userMgmt.invite')" icon="pi pi-plus" size="small" @click="showInviteDialog = true" />
    </template>

    <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      <template v-if="loading">
        <Loading v-for="i in 5" :key="i" class-list="max-w-[200px]" />
      </template>
      <template v-else-if="recruiters?.length && !loading">
        <BaseCard
          v-for="(rec, indx) in recruiters"
          :key="indx.toString()"
          pt:root="drop-shadow-md max-w-[200px] relative"
        >
          <template #header>
            <img alt="rec-pic" class="rounded-t-lg object-cover" :src="rec.recInfo?.[0]?.profilePic || defaultPic" />
            <div
              class="absolute right-2 top-2 cursor-pointer rounded-full"
              @click="removeRecruiter(rec.recInfo?.[0]?.recruiterEmail)"
            >
              <BaseButton variant="text" rounded severity="danger" icon="pi pi-times" size="small" />
            </div>
          </template>
          <template #title>
            <div class="flex flex-nowrap items-center justify-between">
              <div class="truncate">{{ rec.firstName }} {{ rec.lastName }}</div>
            </div>
          </template>
          <template #subtitle>
            <span class="text-gray-400">{{ rec.recInfo?.[0]?.recruiterRole === 'User' ? $t('recruiter.settings.userMgmt.user') : rec.recInfo?.[0]?.recruiterRole }}</span>
          </template>
        </BaseCard>
      </template>
    </div>
    <template v-if="(pendingList?.length ?? 0) && !loading">
      <BaseHeading :text="$t('recruiter.settings.userMgmt.pendingInvitations')" class="mt-8" />
      <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <BaseCard
          v-for="(rec, indx) in pendingList"
          :key="rec._id.$oid"
          pt:root="drop-shadow-md max-w-[200px] relative"
        >
          <template #header>
            <img alt="rec-pic" class="rounded-t-lg object-cover" :src="defaultPic" />
            <div class="absolute right-2 top-2 cursor-pointer rounded-full" @click="removeRecruiter(rec.emailId, true)">
              <BaseButton variant="text" rounded severity="danger" icon="pi pi-times" size="small" />
            </div>
          </template>
          <template #title>
            <div class="flex flex-nowrap items-center justify-between">
              <div class="truncate">{{ rec.firstName }} {{ rec.lastName }}</div>
            </div>
          </template>
          <template #subtitle>
            <span class="text-gray-400">{{ rec.recruiterDepartment.join(', ') }}</span>
          </template>
        </BaseCard>
      </div>
    </template>
  </BaseSection>
  <BaseDialog
    v-model:visible="showInviteDialog"
    dismissableMask
    :style="{ width: '80vw', maxHeight: '90vh' }"
    :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
    :header="$t('recruiter.settings.userMgmt.dialogTitle')"
  >
    <div>
      <FieldArray v-slot="{ fields, push, remove }" name="users">
        <div
          v-for="(field, idx) in fields"
          :key="field.key"
          class="mb-4 grid grid-cols-1 items-start gap-4 border-b border-surface-200 pb-4 sm:grid-cols-12 sm:border-0 sm:pb-0"
        >
          <BaseInput :name="`users[${idx}].email`" type="email" :label="$t('recruiter.settings.userMgmt.email')" class="sm:col-span-3" />
          <BaseInput :name="`users[${idx}].firstName`" type="text" :label="$t('recruiter.settings.userMgmt.firstName')" class="sm:col-span-2" />
          <BaseInput :name="`users[${idx}].lastName`" type="text" :label="$t('recruiter.settings.userMgmt.lastName')" class="sm:col-span-2" />
          <BaseMultiSelect
            :name="`users[${idx}].recruiterDepartment`"
            :label="$t('recruiter.settings.userMgmt.departments')"
            :showToggleAll="false"
            option-value="value"
            class="sm:col-span-3"
            :options="departmentsList"
            display="chip"
          />
          <BaseButton
            v-if="idx !== 0"
            variant="text"
            class="justify-self-end sm:col-span-2 sm:mt-8 sm:justify-self-auto"
            rounded
            severity="danger"
            icon="pi pi-trash"
            @click="remove(idx)"
          />
        </div>
        <BaseButton
          :label="$t('recruiter.settings.userMgmt.addAnother')"
          icon="pi pi-plus"
          size="small"
          @click="push({ email: '', firstName: '', lastName: '', departments: [] })"
        />
      </FieldArray>
    </div>
    <template #footer>
      <div class="flex justify-end gap-2">
        <BaseButton :label="$t('recruiter.settings.userMgmt.cancel')" variant="secondary" @click="showInviteDialog = false" />
        <BaseButton :label="$t('recruiter.settings.userMgmt.sendInvitation')" @click="submit" />
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import type { RecObject } from '@/ts/types/auth.types'
import defaultPic from '@/public/user/default-pic.png'
import BaseCard from '@/components/base/Card.vue'
import BaseDialog from '@/components/base/Dialog.vue'
import { useDepartments } from '@/composables/useDepartments'
import { useForm, FieldArray } from 'vee-validate'
import * as yup from 'yup'
import { isAxiosError } from 'axios'

const authStore = useAuthStore()
// const recruiters = ref<RecObject[]>([])
const loading = ref(false)
// const pendingList = ref<InviteList[]>([])
const { pendingList, recruiters } = storeToRefs(authStore)
const { showSuccess, showWarning } = useMetruToast()
const { confirm } = useConfirm()
const { departmentsList } = useDepartments()
const { t } = useI18n()

const schema = yup.object({
  users: yup.array().of(
    yup.object({
      email: yup
        .string()
        .email('Invalid email')
        .required('Email is required')
        .test('unique-email', t('recruiter.settings.userMgmt.duplicateEmail'), function (value) {
          if (!value) return true
          // `this.from` walks parent objects innermost-first; the last entry is the
          // root form values, so `.users` is the full array of rows being edited.
          const allUsers = (this.from?.at(-1)?.value?.users ?? []) as { email?: string }[]
          const normalized = value.trim().toLowerCase()
          const occurrences = allUsers.filter(u => (u?.email ?? '').trim().toLowerCase() === normalized).length
          return occurrences <= 1
        }),
      firstName: yup.string().min(2).max(30).required('First name is required'),
      lastName: yup.string().min(2).max(30).required('Last name is required'),
      recruiterDepartment: yup
        .array()
        .of(yup.string())
        .min(1, 'At least one department is required')
        .required('Departments are required'),
    }),
  ),
})

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
  initialValues: {
    users: [{ email: '', firstName: '', lastName: '', recruiterDepartment: [''] }],
  },
})

const submit = handleSubmit(async values => {
  // Block emails that already belong to a recruiter or a pending invitation so the
  // same person can't be added twice (the duplicate-card bug, DEV-4159).
  const existingEmails = new Set<string>()
  recruiters.value?.forEach(rec => {
    const email = rec.recInfo?.[0]?.recruiterEmail
    if (email) existingEmails.add(email.trim().toLowerCase())
  })
  pendingList.value?.forEach(rec => {
    if (rec.emailId) existingEmails.add(rec.emailId.trim().toLowerCase())
  })

  const conflict = values.users.find(user => existingEmails.has((user.email ?? '').trim().toLowerCase()))
  if (conflict) {
    showWarning({ message: t('recruiter.settings.userMgmt.emailAlreadyInvited', { email: conflict.email }) })
    return
  }

  await authStore.inviteUser({ invite: values.users })
  showSuccess({ message: t('recruiter.settings.userMgmt.userInvited') })
  showInviteDialog.value = false
  authStore.getPendingList()
})

const showInviteDialog = ref(false)

watch(recruiters, newVal => {
  console.log('recruiters: ', newVal)
})
watch(showInviteDialog, isDialogVisible => {
  if (isDialogVisible) {
    resetForm({
      values: {
        users: [{ email: '', firstName: '', lastName: '', recruiterDepartment: [] }],
      },
    })
  }
})

onMounted(async () => {
  try {
    loading.value = true
    await authStore.getRecList()
    await authStore.getPendingList()
    // recruiters.value = authStore.recruiters
    // pendingList.value = authStore.pendingList
  } catch (error) {
    console.error('Failed to fetch recruiters:', error)
  } finally {
    loading.value = false
  }
})

const removeRecruiter = async (email?: string, pending: boolean = false) => {
  if (!email) return
  try {
    const { rejected } = await confirm({
      title: t('recruiter.settings.userMgmt.removeRecruiter'),
      message: t('recruiter.settings.userMgmt.removeRecruiterConfirm'),
      acceptBtnLabel: t('recruiter.settings.userMgmt.ok'),
      rejectBtnLabel: t('recruiter.settings.userMgmt.cancel'),
    })
    if (rejected) {
      return
    }
    await authStore.removeUser(email)
    if (!pending) await authStore.getRecList()
    else await authStore.getPendingList()
    showSuccess({ message: t('recruiter.settings.userMgmt.recruiterRemoved') })
    authStore.getRecList()
  } catch (e) {
    console.error('Failed to remove recruiter:', e)
  }
}
</script>
