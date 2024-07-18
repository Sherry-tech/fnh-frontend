<template>
  <form @submit.prevent="updatePassword">
    <div class="flex flex-row flex-wrap gap-8 pt-10 text-center">
      <div class="text-center w-full">
        <i
          class="pi pi-lock text-8xl mb-4"
        />
        <h1 class="text-lg">Enter New Password</h1>
      </div>
      <BaseLoginPasswordInput
      name="password"
        type="password"
        :label="$t('signup.passwordInputLabel')"
        :placeholder="$t('signup.passwordInputPlaceholder')"
        required
      />

      <div class="mt-4 w-full">
        <BaseButton size="small" class="block w-full" type="submit">{{ $t('Update password') }}</BaseButton>
        <NuxtLink to="/signup/login" class="mb-2 mt-2 block w-full text-left text-sm underline" replace>{{
          $t('Back to login')
        }}</NuxtLink>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const auth = useAuthStore()
const router = useRouter()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      password: yup.string().min(2).max(30).no_spaces().required(),
    }),
  ),
})

const updatePassword = handleSubmit(async values => {
  try {
    await auth.newPassword({
      password: values.password,
    })
    router.replace('/signup/login')
  } catch (e) {
    console.error(e)
  }
})
</script>
