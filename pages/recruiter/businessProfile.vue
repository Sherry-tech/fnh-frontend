<template>
  <div class="col-span-12">
    <BaseCard class="mb-6">
      <template #content>
        <div class="py-2 text-center text-4xl font-medium">{{ $t('Business Profile Management Console') }}</div>
      </template>
    </BaseCard>

    <BaseCard class="mb-6" pt:body="pt-0">
      <template #header>
        <div
          ref="dropZoneRef"
          class="relative flex min-h-[250px] flex-col items-center justify-center bg-[url(@/assets/images/businessProfile/bannerPlaceholder.svg)] bg-cover bg-center bg-no-repeat text-center"
          :class="[isOverDropZone ? 'border-2 border-dotted' : '']"
          :style="{
            backgroundImage: businessProfileInfo?.banner ? `url(${businessProfileInfo?.banner})` : '',
          }"
          @dragover.prevent
        >
          <div v-if="!businessProfileInfo?.banner" class="py-2 text-4xl font-medium">
            {{ $t('Add the banner of your company!') }}
          </div>
          <div v-if="!businessProfileInfo?.banner" class="py-2 text-4xl font-medium">
            {{ $t('Drop here or use button') }}
          </div>
          <BaseButton
            v-if="!businessProfileInfo?.banner"
            size="small"
            :label="$t('global.buttons.upload')"
            class="text-base"
            @click="fileInputRef?.click()"
          />
          <BaseButton
            v-else
            variant="text"
            rounded
            severity="danger"
            class="absolute right-4 top-4"
            icon="pi pi-trash"
            size="large"
            raised
            @click="deleteBanner"
          />

          <input
            ref="fileInputRef"
            type="file"
            name="file"
            class="hidden"
            accept="image/jpg,image/jpeg,image/png"
            @click="uploadDocClick"
            @change="uploadDocChange"
          />
        </div>
      </template>
      <template #content>
        <div class="flex flex-row items-center justify-center gap-4">
          <BaseInput
            v-model="slogan"
            class="mt-4"
            name="slogan"
            type="text"
            :placeholder="$t('Apply your company slogan, right here')"
          />
          <BaseIcon class="mt-6 cursor-pointer text-2xl text-secondary-500 prime-save" @click="uploadSlogan" />
        </div>
      </template>
    </BaseCard>

    <BaseCard class="mb-6" pt:body="p-0 gap-0" pt:caption="gap-0">
      <template #content>
        <BaseRouterTabs :tabs="tabs" />
      </template>
    </BaseCard>

    <div>
      <NuxtPage />
    </div>

    <div class="mt-6 flex justify-end gap-4">
      <BaseButton
        :label="$t('Preview')"
        severity="secondary"
        @click="navigateTo(`/recruiter/businessProfilePublic/${recruiterInfo?.corporateInfo.companyId}`)"
      />
      <BaseButton :label="businessProfileInfo?.published ? $t('Unpublish') : $t('Publish')" @click="handlePublish" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BaseRouterTab } from '~/ts/types/general.types'

const { t } = useI18n()
const { showWarning, showSuccess } = useMetruToast()
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const { getProfile, createProfile, updateProfile, updateBanner } = useBusinessProfileStore()
const { businessProfileInfo } = storeToRefs(useBusinessProfileStore())

const slogan = ref('')
const fileInputRef = ref<HTMLInputElement | null>(null)
const dropZoneRef = ref<HTMLDivElement>()
const { isOverDropZone } = useDropZone(dropZoneRef, {
  onDrop,
  dataTypes: ['image/jpg', 'image/jpeg', 'image/png'],
})

const tabs = computed((): BaseRouterTab[] => [
  { to: '/recruiter/businessProfile/aboutUs', text: t('About Us') },
  { to: '/recruiter/businessProfile/benefits', text: t('Benefits') },
  { to: '/recruiter/businessProfile/team', text: t('Team') },
  { to: '/recruiter/businessProfile/inside', text: t('Inside') },
  { to: '/recruiter/businessProfile/kpi', text: t('KPI') },
  { to: '/recruiter/businessProfile/socialMedia', text: t('Social Media') },
])

onMounted(async () => {
  const res = await getProfile()
  if (!res || res.length === 0) {
    await createProfile({ aboutUs: '' })
    await getProfile()
  }
  slogan.value = businessProfileInfo.value?.slogun || ''
})

function onDrop(files: File[] | null) {
  const file = files?.[0]
  fileToUrl(file)
}

const uploadDocClick = (e: Event) => {
  const target = e.target as HTMLInputElement
  target.value = ''
}

const uploadDocChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  const file = files?.[0]
  fileToUrl(file)
}

const fileToUrl = async (file?: File) => {
  if (!file?.type.includes('image')) {
    showWarning({
      title: t('Wrong file detected'),
      message: t('Please upload image file'),
    })
    return
  }
  const url = URL.createObjectURL(file)
  await verifyImageAspectRatio(url)
  await uploadBanner(file)
}

const verifyImageAspectRatio = (url: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new window.Image()
    img.onload = () => {
      const aspectRatio = img.width / img.height
      if (img.width < 1300 || aspectRatio < 4) {
        showWarning({
          title: t('Ratio or size issue'),
          message: t(
            'Your banner should have a width of around 1335px, and a ratio of about 4. The ratio is the result of banner width divided by your banners height.',
          ),
        })
        URL.revokeObjectURL(url)
        reject(new Error('Invalid aspect ratio or width'))
        return
      }
      URL.revokeObjectURL(url)
      resolve()
    }
    img.onerror = () => {
      showWarning({
        title: t('Invalid image'),
        message: t('Could not load the image file.'),
      })
      URL.revokeObjectURL(url)
      reject(new Error('Could not load the image file'))
    }
    img.src = url
  })
}

const uploadBanner = async (file: File) => {
  const formData = new FormData()
  formData.append('banner', file)
  await updateBanner(formData)
  await updateProfile({ published: false })
  await getProfile()
}

const deleteBanner = async () => {
  try {
    await updateProfile({ deleteBanner: true, published: false })
    await getProfile()
  } catch (e) {
    console.log(e)
  }
}
const uploadSlogan = async () => {
  try {
    await updateProfile({ slogun: slogan.value, published: false })
    showSuccess({
      title: t('Slogan Saved'),
      message: t('Slogan saved successfully'),
    })
    await getProfile()
  } catch (e) {
    console.log(e)
  }
}

const handlePublish = async () => {
  try {
    await updateProfile({ published: !businessProfileInfo.value?.published })
    showSuccess({
      title: businessProfileInfo.value?.published ? t('Unpublished') : t('Published'),
      message: businessProfileInfo.value?.published
        ? t('Profile unpublished successfully')
        : t('Profile published successfully'),
    })
    await getProfile()
  } catch (e) {
    console.log(e)
  }
}
</script>
