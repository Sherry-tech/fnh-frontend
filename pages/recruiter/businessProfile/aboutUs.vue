<template>
  <BaseCard class="mb-6">
    <template #content>
      <BaseEditor v-model="content" editorStyle="height: 400px" />

      <div class="mt-4 flex justify-end gap-4">
        <BaseButton type="submit" severity="secondary" @click="save">{{ $t('global.buttons.save') }}</BaseButton>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import Editor from 'primevue/editor'

const { showSuccess } = useMetruToast()
const { getProfile, updateProfile } = useBusinessProfileStore()
const { businessProfileInfo } = storeToRefs(useBusinessProfileStore())
const { t } = useI18n()
const content = ref(businessProfileInfo.value?.aboutUs || '')

watch(
  () => businessProfileInfo.value,
  newVal => {
    if (newVal) {
      content.value = newVal.aboutUs || ''
    }
  },
  { deep: true },
)

const save = async () => {
  try {
    await updateProfile({ aboutUs: content.value, published: false })
    await getProfile()
    showSuccess({
      title: t('About us saved'),
      message: t('About us content was saved successfully!'),
    })
  } catch (e) {
    console.log('e: ', e)
  }
}
</script>
