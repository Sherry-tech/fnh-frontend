<template>
  <BaseSection class="mb-3">
    <div class="flex flex-col gap-6 lg:flex-row">
      <BaseVideoPlayer
        :posterImage="candidateDetails?.cProfilePic"
        :videoUrl="candidateDetails?.cProfileVideo"
        videoPoster
        showPlayIcon
        displayAsIs
        class="mx-auto aspect-square max-w-72"
      />
      <div class="w-full">
        <div class="relative">
          <div class="absolute right-0">
            <BaseIcon class="mr-2 cursor-pointer text-2xl ph-chats-circle-fill" />
            <BaseIcon
              class="cursor-pointer text-2xl"
              v-tooltip.top="!liked ? 'like' : 'dislike'"
              :class="[
                !liked ? 'ph-thumbs-up-light' : 'text-secondary-500 ph-thumbs-up-fill',
                totalLikes > 30 ? 'mr-2' : '',
              ]"
              @click="!liked ? handleLike(candidateEmail) : handleDisLike(candidateEmail)"
            />
            <img v-if="totalLikes > 30" src="/public/recruiter/recruitingSearch/fire.svg" width="22" />
          </div>
          <NuxtLink
            :to="{ name: 'candidate-profile-id', params: { id: id }, query: { fromRS: 'true' } }"
            class="mb-2 text-left text-3xl hover:underline"
          >
            {{ candidateDetails?.userFirstName }} {{ candidateDetails?.userLastName }}
          </NuxtLink>
          <h1 class="text-left text-xl text-surface-500">
            {{ candidateDetails?.preferdTypeOfHiring || '' }} -
            {{ candidateDetails?.careerStage?.split(' ')[0] || '' }}
          </h1>
          <BaseDivider class="before:border-primary-500" />
          <div class="flex flex-col md:flex-row">
            <div class="w-full md:w-1/2">
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-home" /> {{ candidateDetails?.cAddress || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-envelope" />{{ candidateEmail || '-' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-phone" />{{ candidateDetails?.cTelephone || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-calendar" />
                {{
                  candidateDetails?.candidateDOB ? $dayjs(candidateDetails?.candidateDOB).format('YYYY-MM-DD') : '---'
                }}
              </h1>
            </div>
            <div class="w-full md:w-1/2">
              <template v-if="isProfessional">
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-briefcase" /> {{ candidateDetails?.profession || '---' }}
                </h1>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-building" /> {{ candidateDetails?.company || '---' }}
                </h1>
              </template>
              <template v-else>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-graduation-cap" />
                  {{ candidateDetails?.interCourseofStudies || '---' }}
                </h1>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify mr-2 prime-building-columns" /> {{ candidateDetails?.universityName || '---' }}
                </h1>
              </template>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 ph-certificate" /> {{ candidateDetails?.interHigestGraduation || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify mr-2 prime-flag" /> {{ candidateDetails?.candidateNationality || '---' }}
              </h1>
            </div>
          </div>
        </div>
        <div class="text-right">
          <BaseButton
            severity="secondary"
            size="small"
            label="Invite"
            @click="emit('handleInvite', { email: candidateEmail, firstName: candidateDetails?.userFirstName || '', lastName: candidateDetails?.userLastName || '' })"
          />
        </div>
      </div>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import type { CandidateProfile, FavoriteListResponse } from '~/ts/types/recruitingSearch.types'

const props = defineProps<{
  candidateDetails: CandidateProfile | FavoriteListResponse['Candidate'][0]
  isLiked: boolean
  candidateEmail: string
  likes: number
  id: string
  forFavorite: boolean
}>()
const liked = ref<boolean>(props.isLiked)
const totalLikes = ref<number>(props.likes)
const { performDisLike, performLike } = useRSStrore()
const { favoriteEmails, favorites } = storeToRefs(useRSStrore())
const { confirm } = useConfirm()

const isProfessional = computed(() => {
  return ['Professional experienced', 'Professional Experienced', 'Expert', 'Job Starter'].includes(
    props.candidateDetails?.careerStage || '',
  )
})

const emit = defineEmits<{
  (e: 'handleInvite', data: { email: string; firstName: string; lastName: string }): void
}>()

const handleLike = (email: string) => {
  totalLikes.value = totalLikes.value++
  liked.value = !liked.value
  favoriteEmails.value = [...favoriteEmails.value!, email]
  promiseWithRetry(() => performLike(email), IMPORTANCE.LOW)
}

const handleDisLike = async (email: string) => {
  if (props.forFavorite) {
    const confirmResponse = await confirm({
      title: 'Remove candidate',
      message: 'Are you sure you want to remove this candidate from your favorites?',
    })
    if (confirmResponse.rejected) return
    let canIndex = favorites.value?.findIndex(candidate => candidate._id.$oid === props.candidateDetails._id.$oid)
    favorites.value = favorites.value?.splice(canIndex!, 1)
  }
  let favIndex = favoriteEmails.value?.findIndex(email => email === props.candidateEmail)
  favoriteEmails.value = favoriteEmails.value?.splice(favIndex!, 1)
  liked.value = !liked.value
  promiseWithRetry(() => performDisLike(email), IMPORTANCE.LOW)
}
</script>
