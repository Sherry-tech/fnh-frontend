<template>
  <form @submit.prevent="resetPassword">
    <div class="flex flex-row flex-wrap gap-4 pt-10">
      <BaseInput
        name="email"
        type="email"
        :label="$t('signup.emailInputLabel')"
        :placeholder="$t('signup.emailInputPlaceholder')"
        required
      />

      <div class="mt-4 w-full">
        <BaseButton size="small" class="block w-full" type="submit">{{ $t('videoInterview.desktop.account.resetPassword') }}</BaseButton>
        <NuxtLink class="mb-2 mt-2 block w-full text-left text-sm underline cursor-pointer" @click="backToLogin">{{
          $t('videoInterview.desktop.account.backToLogin')
        }}</NuxtLink>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const auth = useAuthStore()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().max(50).email().required().lowercase(),
    }),
  ),
})

const resetPassword = handleSubmit(async values => {
  try {
    await auth.forgotPassword({
      email: values.email as string,
    })
  } catch (e) {
    console.error(e)
  }
})

const emit = defineEmits(['backToLogin'])
const backToLogin = () => {
  emit('backToLogin')
}
</script>
