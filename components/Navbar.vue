<template>
  <nav class="bg-secondary-500">
    <div class="grid grid-cols-3 items-center rounded-none bg-secondary-500 px-6 py-2 text-red-400 2xl:container">
      <div class="block lg:col-span-1 lg:hidden">
        <BaseIcon class="text-3xl text-white prime-bars hover:cursor-pointer" @click="toggleSidebar" />
      </div>
      <div class="col-span-1 justify-self-center lg:justify-self-start">
        <img :src="isCI ? companyLogo : '/logos/metru-logo-white.png'" alt="metru-logo" class="inline-block h-12" />
      </div>
      <div class="col-span-1 justify-self-end lg:col-span-2">
        <BaseIcon
          class="text-3xl text-white prime-cog hover:cursor-pointer"
          aria-haspopup="true"
          aria-controls="overlay_menu"
          @click="toggle"
        />

        <PrimeMenu id="overlay_menu" ref="menu" :model="items" :popup="true">
          <template #item="{ item, props, hasSubmenu }">
            <NuxtLink v-if="item.route" v-slot="{ href, navigate }" :to="item.route" custom>
              <a v-ripple :href="href" v-bind="props.action" aria-hidden="false" @click="navigate">
                <BaseIcon :class="item.icon" />
                <span>{{ item.label }}</span>
              </a>
            </NuxtLink>
            <a v-else v-ripple :href="item.url" :target="item.target" v-bind="props.action" aria-hidden="false">
              <BaseIcon :class="item.icon" />
              <span>{{ item.label }}</span>
              <span v-if="hasSubmenu" class="pi pi-fw pi-angle-down ml-2" />
            </a>
          </template>
        </PrimeMenu>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
const authStore = useAuthStore()
const { isRecruiter } = storeToRefs(authStore)
const router = useRouter()

const { applyCIColor, applyDefaultColor } = useCIStyle()
const { recruiterInfo, isCI } = storeToRefs(useRecruiterStore())

const logOut = async () => {
  await authStore.logOut()
  router.push('/signup/login')
}

const menu = ref()

const toggle = (event: Event) => {
  menu.value.toggle(event)
}

const companyLogo = computed(() => {
  return recruiterInfo.value?.corporateInfo.companyLogo || '@/assets/images/logos/metru-logo-white.png'
})

const items = ref([
  {
    label: 'FAQ',
    icon: 'prime-question-circle',
    route: '/candidate/faq/closeup',
  },
  {
    label: 'CI color',
    icon: 'prime-palette',
    command: () =>
      applyCIColor({
        primary: '#f08080',
        secondary: '#9370DB',
      }),
  },
  {
    label: 'Default color',
    icon: 'prime-palette',
    command: applyDefaultColor,
  },
  {
    label: 'Settings',
    icon: 'prime-cog',
    route: isRecruiter ? '/recruiter/settings/account' : '/candidate/settings/account',
  },
  {
    label: 'Logout',
    icon: 'prime-lock',
    command: logOut,
  },
])
</script>
