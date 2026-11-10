<template>
  <div
    class="fixed left-0 top-0 z-50 mx-0 h-full w-screen overflow-scroll transition-transform duration-300 lg:relative lg:w-auto lg:translate-x-0 lg:overflow-visible"
    :class="[
      !isSidebarHidden && $viewport.isLessThan('desktop')
        ? 'translate-x-0 backdrop-blur-sm'
        : '-translate-x-full backdrop-blur-0',
    ]"
    @click="toggleSidebar"
  >
    <BaseCard class="z-20 min-h-full min-w-80 max-w-80 bg-white lg:h-fit" pt:body="p-0 py-6">
      <template #content>
        <PrimeMenu
          :model="sidebarProps.items"
          pt:root="border-none"
          :pt="{
            itemContent: {
              class: 'hover:bg-white bg-white',
            },
          }"
        >
          <template #start>
            <span class="flex flex-row items-center gap-4 p-6 pt-1">
              <img
                v-if="userType === 'Candidate'"
                :src="profilePic || defaultImg"
                alt="profile-picture"
                class="h-28 w-28 rounded-md"
              />
              <RecruiterProfilePicUpload v-else />
              <div class="text-center">
                <h1 class="text-xl font-semibold">{{ firstName }} {{ lastName }}</h1>
                <p class="mx-auto mt-2 w-fit rounded-lg border border-surface-500 px-3 py-1 leading-5">
                  {{ roleLabel }}
                </p>
              </div>
            </span>
          </template>
          <template #item="{ item, props }">
            <NuxtLink
              v-if="item.route"
              v-slot="{ href, navigate }"
              :to="item.route"
              class="flex items-center text-xl transition-all hover:text-secondary-500"
              activeClass="border-l-4 border-secondary-500 text-secondary-500"
            >
              <a :href="href" v-bind="props.action" @click="navigate">
                <template v-if="userType === 'Recruiter' && item.id === 'progressFlow'">
                  <PrimeOverlayBadge :value="recentActivityCount" size="small">
                    <BaseIcon :class="item.icon" class="text-3xl" />
                  </PrimeOverlayBadge>
                  <span class="ml-2">{{ item.label }}</span>
                </template>
                <template v-else>
                  <BaseIcon :class="item.icon" class="text-3xl" />
                  <span class="ml-2">{{ item.label }}</span>
                </template>
              </a>
            </NuxtLink>
            <a
              v-else
              :href="item.url"
              :target="item.target"
              v-bind="props.action"
              class="flex items-center text-xl transition-all hover:text-secondary-500"
              activeClass="border-l-4 border-secondary-500 text-secondary-500"
            >
              <BaseIcon :class="item.icon" class="text-3xl" />
              <span class="ml-2">{{ item.label }}</span>
            </a>
          </template>
        </PrimeMenu>
      </template>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
import defaultImg from '/user/default-pic.png'

const { recentActivityCount } = storeToRefs(usePFStore())
const { t } = useI18n()

type MenuItem = {
  /** Locale-independent handle (the recruiter menu sets it); match on this, never on `label`. */
  id?: string
  label: string
  icon: string
  route?: string
  url?: string
}

const sidebarProps = defineProps<{
  items: MenuItem[]
  firstName?: string
  lastName?: string
  userType?: string
  profilePic?: string
}>()

// `userType` is the role value from the auth store ('Candidate' | 'Recruiter'), not display text.
const roleLabel = computed(() => {
  if (sidebarProps.userType === 'Recruiter') return t('global.roles.recruiter')
  if (sidebarProps.userType === 'Candidate') return t('global.roles.candidate')
  return sidebarProps.userType
})
</script>
