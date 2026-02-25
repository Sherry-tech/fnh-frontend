<template>
  <form @submit.prevent="inviteRegister">
    <div v-auto-animate class="flex flex-row flex-wrap gap-8 pt-10">
      <BaseLoginInput
        name="firstname"
        :label="$t('signup.firstNameLabel')"
        type="text"
        :placeholder="$t('signup.firstNamePlaceholder')"
        required
      />
      <BaseLoginInput
        name="lastname"
        :label="$t('signup.lastNameLabel')"
        type="text"
        :placeholder="$t('signup.lastNamePlaceholder')"
        required
      />
      <BaseLoginInput
        name="email"
        :label="$t('signup.emailInputLabel')"
        type="email"
        :placeholder="$t('signup.emailInputPlaceholder')"
        required
      />
      <BaseLoginInput
        name="password"
        :label="$t('signup.passwordInputLabel')"
        type="password"
        :placeholder="$t('signup.passwordInputPlaceholder')"
        required
      />
      <div class="mt-4 w-full">
        <BaseButton size="small" class="block w-full" type="submit">{{ $t('signup.registerButton') }}</BaseButton>
        <p class="mt-4 text-center text-xs text-gray-500">
          By clicking the register button you agree to the
          <a
            href="https://www.find-hire.com/en-us/terms-and-conditions"
            target="_blank"
            class="font-medium text-primary-600 hover:text-primary-500"
            >business</a
          >
          and
          <a
            href="https://www.find-hire.com/en-us/privacy-policy"
            target="_blank"
            class="font-medium text-primary-600 hover:text-primary-500"
            >privacy</a
          >
          terms.
        </p>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { BasePayload } from '~/ts/types/auth.types'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const { showSuccess } = useMetruToast()

onMounted(() => {
  setValues({
    firstname: (route.query.firstName as string) || '',
    lastname: (route.query.lastName as string) || '',
    email: (route.query.email as string) || '',
  })
})

const { handleSubmit, setValues } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      firstname: yup.string().min(2).max(30).alpha_spaces().required(),
      lastname: yup.string().min(2).max(30).alpha_spaces().required(),
      email: yup.string().max(50).email().required().lowercase(),
      password: yup.string().min(5).max(30).no_spaces().required(),
    }),
  ),
})

const inviteRegister = handleSubmit(async values => {
  try {
    const payload: BasePayload = {
      firstName: values.firstname,
      lastName: values.lastname,
      email: values.email,
      password: values.password,
    }

    await authStore.inviteRegister({
      ...payload,
      compid: route.query.compId as string,
    })
    showSuccess({ message: 'Registration successful. Check your email for account verification.' })
    router.push('/signup/login')
  } catch (e) {
    console.error(e)
  }
})
</script>
