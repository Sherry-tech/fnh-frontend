<template>
  <BaseSection title="IMAP Connection Information" border class="mt-6">
    <template #icons>
      <BaseIcon v-if="!editMode" class="prime cursor-pointer prime-pencil" @click="toggleEditMode" />
    </template>
    <div v-if="!editMode" class="grid grid-cols-2 gap-4">
      <div class="font-semibold">Server</div>
      <div>{{ imapConfig?.imap_domain }}</div>
      <div class="font-semibold">Port</div>
      <div>{{ imapConfig?.imap_port }}</div>
      <div class="font-semibold">Security</div>
      <div>SSL/TLS</div>
      <div class="font-semibold">Username</div>
      <div>{{ imapConfig?.imap_email }}</div>
      <div class="font-semibold">Password</div>
      <div>********</div>
    </div>
    <form v-else @submit.prevent="onSubmit">
      <div class="grid grid-cols-2 gap-4">
        <div class="font-semibold">Server</div>
        <BaseInput name="imap_domain" type="text" v-model="imap_domain" />
        <div class="font-semibold">Port</div>
        <BaseInput name="imap_port" type="text" v-model="imap_port" />
        <div class="font-semibold">Security</div>
        <BaseInput name="imap_security" type="text" readonly />
        <div class="font-semibold">Username</div>
        <BaseInput name="imap_email" type="text" v-model="imap_email" />
        <div class="font-semibold">Password</div>
        <BaseInput name="imap_password" type="password" v-model="imap_password" />
      </div>
      <div class="mt-4 flex justify-end gap-4">
        <BaseButton theme="secondary" @click="onCancel">Cancel</BaseButton>
        <BaseButton type="submit">Save</BaseButton>
      </div>
    </form>
  </BaseSection>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRecruiterStore } from '~/stores/recruiterStore'
import { useForm, useField } from 'vee-validate'
import type { ImapPayload } from '~/ts/types/recruiter.types'

const recruiterStore = useRecruiterStore()
const { imapConfig } = storeToRefs(recruiterStore)
const editMode = ref(false)

const { handleSubmit, setValues } = useForm({
  initialValues: {
    imap_port: imapConfig.value?.imap_port,
    imap_password: imapConfig.value?.imap_password,
    imap_email: imapConfig.value?.imap_email,
    imap_domain: imapConfig.value?.imap_domain,
    imap_security: 'SSL/TLS',
  },
})

const { value: imap_port } = useField<string>('imap_port')
const { value: imap_password } = useField<string>('imap_password')
const { value: imap_email } = useField<string>('imap_email')
const { value: imap_domain } = useField<string>('imap_domain')

const setFormValues = () => {
  setValues({
    imap_port: imapConfig.value?.imap_port,
    imap_password: imapConfig.value?.imap_password,
    imap_email: imapConfig.value?.imap_email,
    imap_domain: imapConfig.value?.imap_domain,
  })
}

const toggleEditMode = () => {
  editMode.value = !editMode.value
  if (editMode.value) {
    setFormValues()
  }
}

const onCancel = () => {
  editMode.value = false
}

const onSubmit = handleSubmit(async values => {
  const payload: Partial<typeof values> = { ...values }
  delete payload.imap_security
  payload.imap_port = Number(values.imap_port)
  // Only send password when user actually changed it.
  // This prevents overwriting the existing password with the same value.
  const currentPassword = imapConfig.value?.imap_password ?? ''
  const nextPassword = values.imap_password ?? ''
  if (nextPassword === currentPassword) {
    payload.imap_password = ''
  }

  await recruiterStore.updateImap(payload as ImapPayload)
  editMode.value = false
  await recruiterStore.getImap()
})
</script>
