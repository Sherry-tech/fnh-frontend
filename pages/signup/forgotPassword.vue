<template>
  <form @submit.prevent="resetPassword">
    <div class="flex flex-row flex-wrap gap-8 pt-10">
      <BaseLoginInput
        name="email"
        type="email"
        :label="$t('signup.emailInputLabel')"
        :placeholder="$t('signup.emailInputPlaceholder')"
        required
      />

      <div class="mt-4 w-full">
        <BaseButton size="small" class="block w-full" type="submit">{{ $t('Reset Password') }}</BaseButton>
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
      email: yup.string().max(50).email().required().lowercase(),
    }),
  ),
})

const resetPassword = handleSubmit(async values => {
  try {
    await auth.forgotPassword({
      email: values.email as string,
    })
    router.replace('/signup/login')
  } catch (e) {
    console.error(e)
  }
})
</script>
