<template>
  <div class="mb-6">
    <BaseTabSelector
      v-model="activeTab"
      aria-label="About Us editor mode"
      :items="[
        { value: 'manual', label: $t('Manual Editing'), icon: 'prime-pencil' },
        { value: 'ai', label: $t('Generate with AI'), icon: 'prime-bolt' },
      ]"
    />
  </div>

  <BaseCard v-if="activeTab === 'manual'" class="mb-6">
    <template #content>
      <BaseEditor v-model="content" editorStyle="height: 400px" />

      <div class="mt-4 flex justify-end gap-4">
        <BaseButton type="submit" severity="secondary" @click="save">{{ $t('global.buttons.save') }}</BaseButton>
      </div>
    </template>
  </BaseCard>

  <BaseCard v-else class="mb-6">
    <template #content>
      <section class="rounded-2xl border border-sky-100 bg-primary-50 p-8">
        <div class="flex items-start gap-4">
          <BaseIcon class="prime mt-1 text-4xl prime-bolt" />

          <div>
            <h2 class="text-2xl font-semibold text-surface-900">{{ $t('AI Description Generator') }}</h2>
            <p class="mt-1 text-lg text-surface-600">
              {{ $t(`We'll draft a professional "About Us" section for you.`) }}
            </p>
          </div>
        </div>

        <div class="mt-8">
          <BaseTextarea
            v-model="aiGenerateText"
            name="aiGenerateText"
            :placeholder="$t('Enter your business website')"
          />
        </div>

        <div class="mt-6">
          <BaseButton severity="secondary" :loading="isGenerating" @click="generate">
            {{ $t('Generate Description') }}
          </BaseButton>
        </div>
      </section>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
const { showSuccess } = useMetruToast()
const { getProfile, updateProfile, generateAboutus } = useBusinessProfileStore()
const { businessProfileInfo } = storeToRefs(useBusinessProfileStore())
const { t } = useI18n()
const content = ref(businessProfileInfo.value?.aboutUs || '')
const activeTab = ref<'manual' | 'ai'>('manual')
const aiGenerateText = ref('')
const isGenerating = ref(false)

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

const generate = async () => {
  if (!aiGenerateText.value) return

  try {
    isGenerating.value = true
    await generateAboutus(aiGenerateText.value)
    showSuccess({
      title: t('About us generated'),
      message: t('AI generated About us content was added successfully!'),
    })
    activeTab.value = 'manual'
  } catch (e) {
    console.log('e: ', e)
  } finally {
    isGenerating.value = false
  }
}
</script>
