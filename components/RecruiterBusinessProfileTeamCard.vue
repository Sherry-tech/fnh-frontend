<template>
  <BaseCard class="min-h-96 bg-surface-100">
    <template #content>
      <div v-if="!public" class="flex justify-between">
        <BaseIcon
          class="cursor-pointer text-xl text-primary-500"
          :class="[isMajor ? 'ph-star-fill' : 'ph-star']"
          @click="toggleMajor"
          v-tooltip.top="isMajor ? t('Remove from major contact') : t('Raise to major contact')"
        />
        <BaseIcon
          class="cursor-pointer text-xl text-primary-500"
          :class="[isVisible ? 'ph-eye' : 'ph-eye-slash']"
          @click="toggleVisible"
          v-tooltip.top="isVisible ? t('Hide contact in business profile') : t('Show contact in business profile')"
        />
      </div>
      <div class="mb-4 text-center">
        <div
          v-if="!member.recInfo[0].profilePic"
          class="mx-auto flex aspect-square w-28 items-center justify-center rounded-full bg-surface-200"
        >
          <BaseIcon class="text-4xl text-primary-500 ph-user-bold" />
        </div>
        <img
          v-else
          class="mx-auto aspect-square w-28 rounded-full"
          :src="member.recInfo[0].profilePic"
          alt="Profile Picture"
        />
      </div>
      <hr />
      <div class="py-4 text-center">
        <p class="mb-2 text-2xl font-semibold text-secondary-500">{{ member.firstName }} {{ member.lastName }}</p>
        <p class="mb-8 text-base text-surface-500">{{ member.recInfo[0].recruiterRole }}</p>
        <p class="text-base text-surface-500">{{ member.recInfo[0].recruiterEmail }}</p>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { BpTeam, BPTeamsItem } from '~/ts/types/businessProfile.types'

const props = withDefaults(
  defineProps<{
    member: BpTeam | BPTeamsItem
    public?: boolean
  }>(),
  {
    public: false,
  },
)

const isMajor = ref(props.member.recInfo[0].recMajorContact || false)
const isVisible = ref(props.member.recInfo[0].recPublish || false)

const { updateProfile, getProfile, updateTeam } = useBusinessProfileStore()
const { showWarning } = useMetruToast()
const { t } = useI18n()

const toggleMajor = async () => {
  isMajor.value = !isMajor.value

  const member = {
    recruiterEmail: props.member.recInfo[0].recruiterEmail,
    recDesignation: props.member.recInfo[0].recruiterRole,
    recContact: `${props.member.firstName} ${props.member.lastName}`,
    recMajorContact: isMajor.value,
    recPublish: true,
  }
  await updateTeam(member)
  await updateProfile({ published: false })
  await getProfile()
}

const toggleVisible = async () => {
  // if (isMainView) {
  //   return console.log('chat with recruiter now!')
  // }

  if (isMajor.value && isVisible.value) {
    showWarning({
      title: t("Can't hide major contacts"),
      message: t("Major contact can't be hidden. Please change status first."),
    })

    return
  }

  isVisible.value = !isVisible.value

  const member = {
    recruiterEmail: props.member.recInfo[0].recruiterEmail,
    recDesignation: props.member.recInfo[0].recruiterRole,
    recContact: `${props.member.firstName} ${props.member.lastName}`,
    recPublish: isVisible.value,
  }
  await updateTeam(member)
  await updateProfile({ published: false })
  await getProfile()
}
</script>
