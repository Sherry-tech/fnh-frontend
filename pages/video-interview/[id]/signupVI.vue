<template>
  <div>
    <BaseCard class="mx-auto h-fit min-h-[600px] w-full md:w-1/2" pt:body="h-full" pt:content="h-full">
      <template #content>
        <div v-auto-animate class="h-full max-h-fit">
          <h4 class="text-2xl font-medium text-center mb-6">
            {{ $t(`You've finished shooting the video interview. `) }}
            <br>
            {{ $t('To send the application, please login or register.') }}
          </h4>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-11 md:gap-0">
            <VideoInterviewLogin class="md:col-span-5"/>
            <BaseDivider class="hidden md:block md:col-span-1" layout="vertical"/>
            <BaseDivider class="md:hidden"/>
            <VideoInterviewNewAccount class="md:col-span-5"/>
          </div>
        </div>
      </template>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
const { isLoggedIn, isCandidate } = useAuthStore()
const router = useRouter()

onMounted(() => {
  if(isLoggedIn && isCandidate) {
    router.replace({name: 'video-interview-id-completed'})
  }
})

</script>
