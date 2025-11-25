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
        <NuxtLink
          v-if="props.loginLink"
          :to="companyParam ? `/${companyParam}/signup/login` : '/signup/login'"
          class="mb-2 mt-2 block w-full text-left text-sm underline"
          replace
          >{{ $t('Back to login') }}</NuxtLink
        >
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const auth = useAuthStore()
const { isCandidate, isRecruiter } = storeToRefs(auth)
const router = useRouter()
const route = useRoute()
const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().max(50).email().required().lowercase(),
    }),
  ),
})

const companyParam = computed(() => {
  if ((route.params as any).companyName) return (route.params as any).companyName[0].split('-').join(' ')
})

const props = withDefaults(defineProps<{ loginLink?: boolean }>(), {
  loginLink: true,
})

const emit = defineEmits(['toggle'])

const resetPassword = handleSubmit(async values => {
  try {
    await auth.forgotPassword({
      email: values.email as string,
    })
    if (isCandidate.value || isRecruiter.value) {
      emit('toggle')
      return
    }
    router.replace('/signup/login')
  } catch (e) {
    console.error(e)
  }
})
</script>
