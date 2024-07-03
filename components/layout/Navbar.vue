<template>
  <nav class="grid grid-cols-3 items-center rounded-none bg-secondary-500 px-12 py-3 text-red-400">
    <div class="block lg:col-span-1 lg:hidden">
      <i
        class="pi pi-bars text-4xl text-white hover:cursor-pointer"
      ></i>
    </div>
    <div class="col-span-1 justify-self-center lg:justify-self-start">
      <img src="@/assets/images/logos/metru-logo-white.png" alt="metru-logo" class="inline-block w-32" />
    </div>
    <div class="col-span-1 justify-self-end lg:col-span-2">
      <i
        class="pi pi-cog text-4xl text-white hover:cursor-pointer"
        @click="toggle"
        aria-haspopup="true"
        aria-controls="overlay_menu"
      ></i>
      <PrimeMenu ref="menu" id="overlay_menu" :model="items" :popup="true">
        <template #item="{ item, props, hasSubmenu }">
          <router-link v-if="item.route" v-slot="{ href, navigate }" :to="item.route" custom>
            <a v-ripple :href="href" v-bind="props.action" @click="navigate">
              <span :class="item.icon" />
              <span class="ml-2">{{ item.label }}</span>
            </a>
          </router-link>
          <a v-else v-ripple :href="item.url" :target="item.target" v-bind="props.action">
            <span :class="item.icon" />
            <span class="ml-2">{{ item.label }}</span>
            <span v-if="hasSubmenu" class="pi pi-fw pi-angle-down ml-2" />
          </a>
        </template>
      </PrimeMenu>
    </div>
  </nav>
</template>

<script setup lang="ts">
const authStore = useAuthStore()
const router = useRouter()

const applyCiColor = () => {
  useCssVar('--secondary-color-500').value = 'lightcoral'
  useCssVar('--primary-color-500').value = 'mediumpurple'
}

const applyDefaultColor = () => {
  useCssVar('--secondary-color-500').value = '#248291'
  useCssVar('--primary-color-500').value = '#FABC60'
}

const logOut = async () => {
  await authStore.logOut()
  router.push('/signup/login')
}

let menu = ref()

const toggle = (event: Event) => {
  menu.value.toggle(event)
}

const items = ref([
  {
    label: 'FAQ',
    icon: 'pi pi-question-circle',
    route: '/',
  },
  {
    label: 'CI color',
    icon: 'pi pi-palette',
    command: applyCiColor,
  },
  {
    label: 'Default color',
    icon: 'pi pi-palette',
    command: applyDefaultColor,
  },
  {
    label: 'Logout',
    icon: 'pi pi-lock',
    command: logOut,
  },
])
</script>
