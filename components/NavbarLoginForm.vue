<template>
  <!-- Below `lg` the inline form does not fit next to the logo, so the same three
       actions collapse into buttons that take the user to the full login page. -->
  <div class="flex shrink-0 items-center gap-2 lg:hidden">
    <BaseButton
      type="button"
      size="small"
      class="!min-w-0 px-4"
      :label="$t('signup.loginButton')"
      @click="router.push('/signup/login')"
    />
    <!-- Hidden on phones: the two buttons plus the logo do not fit on a 390px bar -->
    <BaseButton
      type="button"
      size="small"
      outlined
      class="!min-w-0 hidden px-4 sm:inline-flex"
      :label="$t('signup.recruiterButton')"
      @click="router.push(recruiterSignupRoute)"
    />
  </div>

  <form class="hidden items-start gap-3 lg:flex" @submit.prevent="login">
    <div class="w-40 xl:w-56">
      <BaseInput name="email" type="email" :placeholder="$t('signup.emailInputLabel')" />
    </div>
    <div class="w-40 xl:w-56">
      <BaseInput name="password" type="password" :placeholder="$t('signup.passwordInputLabel')" />
    </div>
    <BaseButton type="submit" class="!min-w-0 px-6 xl:!min-w-36" :label="$t('signup.loginButton')" />
    <BaseButton
      type="button"
      severity="contrast"
      outlined
      class="!min-w-0 px-6 xl:!min-w-36"
      :label="$t('signup.forgotPasswordButton')"
      @click="router.push('/signup/forgotPassword')"
    />
    <BaseButton
      type="button"
      outlined
      class="!min-w-0 px-6 xl:!min-w-36"
      :label="$t('signup.recruiterButton')"
      @click="router.push(recruiterSignupRoute)"
    />
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const queryParams = useQueryParams()

// This CTA says "Recruiter", so the signup form has to open with Recruiter
// pre-selected instead of the Candidate default.
const recruiterSignupRoute = '/signup/newAccount?userType=Recruiter'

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
    // Same destination as the login page: the page the user was sent to login from,
    // else `/`, which lets the global middleware pick the role-aware landing route.
    router.push(getLoginRedirect(route.query) ?? `/${queryParams.value || ''}`)
  } catch (e) {
    console.error(e)
  }
})
</script>
