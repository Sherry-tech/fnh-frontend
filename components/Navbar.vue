<template>
  <nav class="bg-secondary-500">
    <div class="grid grid-cols-3 items-center rounded-none bg-secondary-500 px-6 py-2 text-red-400 2xl:container">
      <div class="block lg:col-span-1 lg:hidden">
        <BaseIcon class="text-3xl text-white prime-bars hover:cursor-pointer" @click="toggleSidebar" />
      </div>
      <div class="col-span-1 justify-self-center lg:justify-self-start">
        <img :src="companyLogo" alt="metru-logo" class="inline-block h-16" />
      </div>
      <div v-if="isLoggedIn" class="col-span-1 justify-self-end lg:col-span-2">
        <BaseIcon
          class="text-3xl text-white prime-cog hover:cursor-pointer"
          aria-haspopup="true"
          aria-controls="overlay_menu"
          @click="toggle"
        />

        <PrimeMenu id="overlay_menu" ref="menu" :model="items" :popup="true">
          <template #item="{ item, props }">
            <NuxtLink v-if="item.route" v-slot="{ href, navigate }" :to="item.route" custom>
              <a v-ripple :href="href" v-bind="props.action" aria-hidden="false" @click="navigate">
                <BaseIcon :class="item.icon" />
                <span>{{ item.label }}</span>
              </a>
            </NuxtLink>
            <a v-else v-ripple :href="item.url" :target="item.target" v-bind="props.action" aria-hidden="false">
              <BaseIcon :class="item.icon" />
              <span>{{ item.label }}</span>
            </a>
          </template>
        </PrimeMenu>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
const authStore = useAuthStore()
const candidateStore = useCandidateStore()
const { candidateInfo, candidateDetails, isCI: isCICan } = storeToRefs(candidateStore)
const { isRecruiter, isCandidate } = storeToRefs(authStore)
const router = useRouter()
const { isLoggedIn } = authStore
const { recruiterInfo, isCI } = storeToRefs(useRecruiterStore())
const { companyInfo } = storeToRefs(useAuthStore())

const logOut = async () => {
  const companyName = companyInfo.value?.compName
  await authStore.logOut()
  isCI.value && companyName ? router.push(`/${companyName}/signup/login`) : router.push('/signup/login')
}

const menu = ref()

const toggle = (event: Event) => {
  menu.value.toggle(event)
}

const companyLogo = computed(() => {
  if (isCandidate.value) {
    return isCICan.value
      ? candidateDetails.value?.corporateInfo && candidateDetails.value?.corporateInfo[0].companyLogo
        ? candidateDetails.value?.corporateInfo[0].companyLogo
        : '/logos/find-hire-logo-light.svg'
      : '/logos/find-hire-logo-light.svg'
  } else
    return isCI.value
      ? recruiterInfo.value?.corporateInfo.companyLogo || '/logos/find-hire-logo-light.svg'
      : '/logos/find-hire-logo-light.svg'
})

const items = ref([
  {
    label: 'FAQ',
    icon: 'prime-question-circle',
    route: '/candidate/faq/closeup',
  },
  {
    label: 'Settings',
    icon: 'prime-cog',
    route: isRecruiter.value ? '/recruiter/settings/account' : '/candidate/settings/account',
  },
  {
    label: 'Logout',
    icon: 'prime-lock',
    command: logOut,
  },
])
</script>
