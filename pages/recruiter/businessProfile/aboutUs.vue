<template>
  <BaseCard class="mb-6">
    <template #content>
      <Editor v-model="content" editorStyle="height: 400px">
        <template #toolbar>
          <span class="ql-formats">
            <select class="ql-font" />
            <select class="ql-header">
              <option value="1" />
              <option value="2" />
              <option value="3" />
              <option value="4" />
              <option value="5" />
              <option value="6" />
              <option value="7" selected />
            </select>
          </span>
          <span class="ql-formats">
            <button class="ql-bold" />
            <button class="ql-italic" />
            <button class="ql-underline" />
            <button class="ql-strike" />
          </span>
          <span class="ql-formats">
            <select class="ql-color" />
            <select class="ql-background" />
          </span>
          <span class="ql-formats">
            <button class="ql-list" value="ordered" />
            <button class="ql-list" value="bullet" />
            <button class="ql-indent" value="-1" />
            <button class="ql-indent" value="+1" />
          </span>
          <span class="ql-formats">
            <button class="ql-direction" value="rtl" />
            <select class="ql-align" />
          </span>
        </template>
      </Editor>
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

// const publish = async () => {
//   try {
//     await updateProfile({ published: true })
//     await getProfile()
//   } catch (e) {
//     console.log('e: ', e)
//   }
// }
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
