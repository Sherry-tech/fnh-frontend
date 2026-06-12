<template>
  <div class="flex gap-2 border-b">
    <NuxtLink
      v-for="tab in tabs"
      :key="tab.page"
      :to="`/admin/companies/${companyId}/${tab.page}`"
      class="border-b-2 px-4 py-3 hover:text-secondary-500"
      :class="
        currentPage === tab.page
          ? 'border-secondary-500 font-semibold text-secondary-500'
          : 'border-transparent text-surface-600'
      "
    >
      {{ tab.label }} ({{ tab.count }})
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  users: unknown[]
  products: unknown[]
}>()

const route = useRoute()
const { t } = useI18n()

const companyId = computed(() => String(route.params.companyId))
const currentPage = computed(() => route.path.split('/').at(-1))

const tabs = computed(() => [
  { page: 'users', label: t('admin.companyUsers'), count: props.users.length },
  { page: 'products', label: t('admin.products'), count: props.products.length },
])
</script>
