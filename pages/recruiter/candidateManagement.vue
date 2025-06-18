<template>
  <BaseSection :title="$t('candidateManagement.invite')" :border="false" class="mb-4">
    <template #icons>
      <div class="flex items-center gap-2">
        <i class="pi pi-envelope" />
        <span>{{ $t('candidateManagement.invite') }}</span>
      </div>
    </template>
  </BaseSection>

  <BaseSection :border="true">
    <template #icons>
      <div class="flex items-center justify-end gap-2">
        <BaseSelect name="language" required :options="products" :default-value="products[0]" />
        <BaseSelect name="language" required :options="products" :default-value="products[0]" />
      </div>
    </template>
    <div class="mb-2">{{ $t('candidateManagement.desc') }}</div>
    <RecruiterCMPanel />
    <RecruiterCMPanel />
    <RecruiterCMPanel />
  </BaseSection>
</template>

<script setup lang="ts">
const products = ref([
  { label: 'Product 1', value: 'product1' },
  { label: 'Product 2', value: 'product2' },
  { label: 'Product 3', value: 'product3' },
])
</script>
