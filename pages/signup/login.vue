<template>
  <div class="flex flex-row flex-wrap gap-8 pt-10">
    <BaseLoginInput name="email" label="Email" type="email" placeholder="Enter Email" required></BaseLoginInput>
    <BaseLoginInput name="password" label="Password" type="password" placeholder="Enter password" required></BaseLoginInput>

    <div class="mt-6 w-full">
      <NuxtLink external to="http://abcd.com" target="_blank" class="mb-2 block w-full text-right text-sm underline">Forgot password</NuxtLink>
      <BaseButton size="small" class="block w-full" @click="login">Login</BaseButton>
    </div>

    <p class="w-full text-center text-sm">
      New here? <NuxtLink to="/signup/newAccount" class="text-secondary">Create new account</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'

let auth = useAuthStore()
let router = useRouter()

let { meta, validate } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().min(2).email().required(),
      password: yup.string().min(6).required(),
    }),
  ),
})


let login = async () => {
  const { valid, values } = await validate()
  if (!valid || !values) return

  await auth.login({
    username: values.email as string,
    password: values.password as string,
    skipValidation: false,
  })

  router.push('/')
}
</script>
