<template>
  <div>
    <nav class="bg-secondary-500">
      <div class="flex items-center justify-between px-6 py-2 2xl:container">
        <img src="/logos/find-hire-logo-light.svg" alt="metru-logo" class="inline-block h-16" />
        <div class="flex items-center gap-4">
          <span class="hidden text-white sm:inline">{{ $t('admin.adminPanel') }}</span>
          <BaseIcon class="text-3xl text-white prime-sign-out hover:cursor-pointer" @click="logOut" />
        </div>
      </div>
    </nav>
    <div class="border-b bg-white">
      <div class="flex gap-2 px-6 2xl:container">
        <NuxtLink
          v-for="tab in tabs"
          :key="tab.route"
          :to="tab.route"
          class="border-b-2 px-4 py-3 hover:text-secondary-500"
          :class="
            tab.active ? 'border-secondary-500 font-semibold text-secondary-500' : 'border-transparent text-surface-600'
          "
        >
          {{ tab.label }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const { t } = useI18n()

const tabs = computed(() => [
  {
    label: t('admin.userAdministration'),
    route: '/admin/users',
    active: route.path.startsWith('/admin/users'),
  },
  {
    label: t('admin.companies'),
    route: '/admin/companies',
    active: route.path.startsWith('/admin/companies'),
  },
  {
    label: t('admin.products'),
    route: '/admin/products',
    active: route.path.startsWith('/admin/products'),
  },
])

const logOut = async () => {
  await authStore.logOut()
  router.push('/signup/login')
}
</script>
