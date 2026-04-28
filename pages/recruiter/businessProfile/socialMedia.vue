<template>
  <BaseCard class="mb-6">
    <template #content>
      <h1 class="mb-4 text-center text-3xl text-secondary-500">{{ $t('Your Social Media Pages - Enter URL here') }}</h1>
      <form v-auto-animate class="mx-auto grid w-2/3 gap-4" @submit.prevent="saveSocials">
        <div
          v-for="(social, index) in socialsData"
          :key="social.slNo"
          class="flex w-full items-center justify-between gap-4"
        >
          <BaseIcon class="text-2xl text-secondary-500" :class="social.logo" />
          <BaseInput
            :key="social.slNo"
            v-model="social.link"
            :name="`socialData[${index}].link`"
            type="text"
            :placeholder="$t(social.placeholder)"
            required
          />
        </div>
        <div class="flex justify-end gap-4">
          <BaseButton type="submit" severity="secondary">{{ $t('global.buttons.save') }}</BaseButton>
        </div>
      </form>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const { createSocials, updateSocials, getProfile, updateProfile } = useBusinessProfileStore()
const { socials } = storeToRefs(useBusinessProfileStore())
const { showSuccess, showWarning } = useMetruToast()
const { t } = useI18n()

const socialsData = ref([
  {
    socialId: '',
    slNo: 6,
    placeholder: 'LinkedIn',
    logo: 'fa6-brands-linkedin',
    link: '',
  },
  {
    socialId: '',
    slNo: 5,
    placeholder: 'Tik Tok',
    logo: 'fa6-brands-tiktok',
    link: '',
  },
  {
    socialId: '',
    slNo: 2,
    placeholder: 'Instagram',
    logo: 'fa6-brands-instagram',
    link: '',
  },
  {
    socialId: '',
    slNo: 4,
    placeholder: 'Facebook',
    logo: 'fa6-brands-facebook',
    link: '',
  },
  {
    socialId: '',
    slNo: 3,
    placeholder: 'X (Formerly Twitter)',
    logo: 'fa6-brands-square-x-twitter',
    link: '',
  },
  {
    socialId: '',
    slNo: 1,
    placeholder: 'YouTube',
    logo: 'fa6-brands-youtube',
    link: '',
  },
])

onMounted(() => {
  socialsData.value = socialsData.value.map(s => {
    const saved = socials.value?.find(i => i.socialType === s.placeholder)
    return {
      ...s,
      link: saved ? saved.socialLink : '',
      socialId: saved ? saved._id.$oid : '',
    }
  })
})

const socialSchema = yup
  .object({
    link: yup.string().url('Please enter a valid URL'),
  })
  .strict()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      socialData: yup.array().of(socialSchema),
    }),
  ),
})

const saveSocials = handleSubmit(async values => {
  // early return
  if (!socials.value?.length && socialsData.value.every(x => !x.link.length) && !values.socialData?.length) {
    return
  }
  // prepair API payload
  const payloads = socialsData.value.map(x => ({
    socialId: x.socialId,
    slNo: x.slNo,
    socialType: x.placeholder,
    socialLink: x.link,
    published: true,
  }))
  try {
    // discussed with Jupiter: loop over socials array and call api for each item to update multiple socials "at once"
    for (let i = 0; i < payloads.length; i++) {
      const payload = payloads[i]
      // check if socials already have been created and call "update" API, else call "create" API
      if (socials.value?.length && payloads[i].socialId) {
        await updateSocials(payload)
      } else if (payloads[i].socialLink.length) {
        await createSocials(payload)
      }
    }
    await updateProfile({ published: false })
    await getProfile()
    showSuccess({
      title: t('Success'),
      message: t('Social media links updated successfully!'),
    })
  } catch (e) {
    console.error(e)
    showWarning({
      title: t('Something went wrong'),
      message: t('Please try again later.'),
    })
  }
})
</script>
