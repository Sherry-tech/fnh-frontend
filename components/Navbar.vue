<template>
  <nav :class="showPublicBar ? 'border-b border-surface-200 bg-white' : 'bg-secondary-500'">
    <!-- Logged out (public pages): white bar carrying the login form, like v1 -->
    <div v-if="showPublicBar" class="flex items-center justify-between gap-4 px-6 py-2 2xl:container">
      <NuxtLink to="/jobs" class="min-w-0">
        <img :src="companyLogo" alt="metru-logo" class="inline-block h-10 md:h-12 lg:h-16" />
      </NuxtLink>
      <NavbarLoginForm />
    </div>

    <div v-else class="grid grid-cols-3 items-center rounded-none bg-secondary-500 px-6 py-2 text-red-400 2xl:container">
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
// Only the public shell (layouts/default.vue) may show the white login bar, so
// logging out of a role layout keeps the teal bar until the route changes
// instead of flashing a login form into the candidate/recruiter chrome.
// Not named `props`: the PrimeMenu #item slot below already binds a `props`
const { public: isPublicShell = false } = defineProps<{ public?: boolean }>()

const authStore = useAuthStore()
const candidateStore = useCandidateStore()
const { candidateInfo, candidateDetails, isCI: isCICan } = storeToRefs(candidateStore)
const { isRecruiter, isCandidate, isLoggedIn } = storeToRefs(authStore)
const router = useRouter()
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

const showPublicBar = computed(() => isPublicShell && !isLoggedIn.value)

const companyLogo = computed(() => {
  // The public bar is white, so the light logo would be invisible on it
  if (showPublicBar.value) return '/logos/find-hire-logo-dark.svg'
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

const { t } = useI18n()

// Computed, not a one-off ref: the role (and language) can change while the navbar stays mounted.
// Recruiters used to get the candidate Close-up FAQ here; their FAQ lives under /recruiter/faq.
const items = computed(() => [
  {
    label: t('global.navbar.faq'),
    icon: 'prime-question-circle',
    route: isRecruiter.value ? '/recruiter/faq/jobcode' : '/candidate/faq/closeup',
  },
  {
    label: t('global.navbar.settings'),
    icon: 'prime-cog',
    route: isRecruiter.value ? '/recruiter/settings/account' : '/candidate/settings/account',
  },
  {
    label: t('global.navbar.logout'),
    icon: 'prime-lock',
    command: logOut,
  },
])
</script>
