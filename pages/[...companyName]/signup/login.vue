<template>
  <form @submit.prevent="login">
    <div class="flex flex-row flex-wrap gap-8 pt-10">
      <BaseLoginInput
        name="email"
        type="email"
        :label="$t('signup.emailInputLabel')"
        :placeholder="$t('signup.emailInputPlaceholder')"
        required
      />
      <BaseLoginInput
        name="password"
        type="password"
        :label="$t('signup.passwordInputLabel')"
        :placeholder="$t('signup.passwordInputPlaceholder')"
        required
      />

      <div class="mt-4 w-full">
        <NuxtLink
          :to="companyParam ? `/${companyParam}/signup/forgotPassword` : '/signup/forgotPassword'"
          class="mb-2 block w-full text-right text-sm underline"
          >{{ $t('signup.forgotPasswordButton') }}</NuxtLink
        >
        <BaseButton size="small" class="block w-full text-base" type="submit">{{
          $t('signup.loginButton')
        }}</BaseButton>
      </div>

      <p class="w-full text-center text-sm">
        {{ $t('signup.newHere') }}
        <NuxtLink
          :to="companyParam ? `/${companyParam}/signup/newAccount` : '/signup/newAccount'"
          class="text-secondary-500"
          replace
          >{{ $t('signup.createAccountButton') }}</NuxtLink
        >
      </p>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const { showSuccess } = useMetruToast()
const queryParams = useQueryParams()

onMounted(() => {
  console.log('queryParams: ', queryParams.value)
  setTimeout(() => {
    // Show a toast if the user is coming from email activation url
    if (route.query.activation) showSuccess({ message: 'Congratulations! Your account is activated' })
  }, 200)
})

const companyParam = computed(() => {
  if ((route.params as any).companyName) return (route.params as any).companyName[0].split('-').join(' ')
})

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().max(50).email().required().lowercase(),
      password: yup.string().no_spaces().min(5).max(30).required(),
    }),
  ),
})

const login = handleSubmit(async values => {
  try {
    await auth.login({
      username: values.email,
      password: values.password,
      skipValidation: false,
    })

    if (queryParams.value?.includes('product')) {
      router.push(`/recruiter/products${queryParams.value}`)
      return
    }
    router.push(`/${queryParams.value || ''}`)
  } catch (e) {
    console.error(e)
  }
})
</script>
