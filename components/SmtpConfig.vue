<template>
  <BaseSection title="SMTP Connection Information" border class="mt-6">
    <template #icons>
      <BaseIcon v-if="!editMode" class="prime cursor-pointer prime-pencil" @click="toggleEditMode" />
    </template>
    <div v-if="!editMode" class="grid grid-cols-2 gap-4">
      <div class="font-semibold">Server</div>
      <div>{{ smtpConfig?.smtp_domain }}</div>
      <div class="font-semibold">Port</div>
      <div>{{ smtpConfig?.smtp_port }}</div>
      <div class="font-semibold">Security</div>
      <div>SSL/TLS</div>
      <div class="font-semibold">Username</div>
      <div>{{ smtpConfig?.smtp_email }}</div>
      <div class="font-semibold">Password</div>
      <div>********</div>
    </div>
    <form v-else @submit.prevent="onSubmit">
      <div class="grid grid-cols-2 gap-4">
        <div class="font-semibold">Server</div>
        <BaseInput name="smtp_domain" type="text" v-model="smtp_domain" />
        <div class="font-semibold">Port</div>
        <BaseInput name="smtp_port" type="text" v-model="smtp_port" />
        <div class="font-semibold">Security</div>
        <BaseInput name="smtp_security" type="text" readonly />
        <div class="font-semibold">Username</div>
        <BaseInput name="smtp_email" type="text" v-model="smtp_email" />
        <div class="font-semibold">Password</div>
        <BaseInput name="smtp_password" type="password" v-model="smtp_password" />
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
import type { SmtpPayload } from '~/ts/types/recruiter.types'

const recruiterStore = useRecruiterStore()
const { smtpConfig } = storeToRefs(recruiterStore)
const editMode = ref(false)

const { handleSubmit, setValues } = useForm({
  initialValues: {
    smtp_port: smtpConfig.value?.smtp_port,
    smtp_password: smtpConfig.value?.smtp_password,
    smtp_email: smtpConfig.value?.smtp_email,
    smtp_domain: smtpConfig.value?.smtp_domain,
    smtp_security: 'SSL/TLS',
  },
})

const { value: smtp_port } = useField<string>('smtp_port')
const { value: smtp_password } = useField<string>('smtp_password')
const { value: smtp_email } = useField<string>('smtp_email')
const { value: smtp_domain } = useField<string>('smtp_domain')

const setFormValues = () => {
  setValues({
    smtp_port: smtpConfig.value?.smtp_port,
    smtp_password: smtpConfig.value?.smtp_password,
    smtp_email: smtpConfig.value?.smtp_email,
    smtp_domain: smtpConfig.value?.smtp_domain,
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
  delete payload.smtp_security
  payload.smtp_port = Number(values.smtp_port)
  // Only send password when user actually changed it.
  // This prevents overwriting the existing password with the same value.
  const currentPassword = smtpConfig.value?.smtp_password ?? ''
  const nextPassword = values.smtp_password ?? ''
  if (nextPassword === currentPassword) {
    payload.smtp_password = ''
  }

  await recruiterStore.updateSmtp(payload as SmtpPayload)
  editMode.value = false
  await recruiterStore.getSmtp()
})
</script>
