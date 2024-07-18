<template>
  <div class="text-center">
    <i class="pi pi-envelope text-8xl mb-4"/>
    <h1 class="text-lg">{{ $t('You have registered successfully on metru!') }}</h1>
    <p class="mt-4 w-full text-center text-sm">{{ $t('Please confirm your email address.') }}</p>
    <p class="w-full text-center text-sm">{{ $t('Just check your email inbox') }}</p>
    <a
      class="w-full pt-2 text-center text-sm text-secondary-500 underline hover:cursor-pointer"
      @click="toggleResendMailModal"
    >
      {{ $t(`Didn't receive our email?`) }}
    </a>

    <div class="card flex justify-center">
      <PrimeDialog
        v-model:visible="visible"
        :header="$t('Resend Email')"
        pt:title="text-center w-full"
        pt:mask:class="backdrop-blur-sm"
      >
        <div class="px-10">
          <h1 class="mb-2 text-lg text-surface-700">
            {{ $t('Not received your activation email yet? Here are a few tips') }}
          </h1>

          <ol class="list-decimal">
            <li>{{ $t('Please be patient - Sometimes it takes a while for email to arrive.') }}</li>
            <li>{{ $t('Have a look in your spam folder to see if our email ended up there.') }}</li>
            <li>
              {{ $t(`Here's a new link for you: `) }}
              <a class="text-secondary-500 underline hover:cursor-pointer" @click="requestNewActivationlink">
                {{ $t(`Send new activation link`) }}
              </a>
            </li>
          </ol>
        </div>
      </PrimeDialog>
    </div>

    <div class="mt-4 w-full">
      <NuxtLink to="/signup/login" class="mb-2 mt-2 block w-full text-left text-sm" replace>
        <BaseButton size="small" class="block w-full">{{ $t('Back to login') }}</BaseButton>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const auth = useAuthStore()
const route = useRoute()

const visible = ref(false)

const toggleResendMailModal = () => {
  visible.value = !visible.value
}

const requestNewActivationlink = async () => {
  try {
    toggleResendMailModal()
    await auth.requestNewActivationlink({
      email: route.query.email || auth.userData?.email,
    })
  } catch (e) {
    console.error(e)
  }
}
</script>
