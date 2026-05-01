<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '~/stores/authStore'
import { useBusinessProfileStore } from '~/stores/businessProfileStore'
import RecruiterBusinessProfileTeamCard from '~/components/RecruiterBusinessProfileTeamCard.vue'
import BaseSection from '~/components/base/Section.vue'
import BaseEditor from '~/components/base/Editor.vue'

definePageMeta({
  name: 'recruiter-businessProfilePublic-id',
  layout: 'default',
})

const authStore = useAuthStore()
const businessProfileStore = useBusinessProfileStore()
const jobStore = useJobStore()
const page = ref(1)
const { jobResults, jobsCount } = storeToRefs(jobStore)
const { recruiterInfo } = storeToRefs(useRecruiterStore())
import type { BusinessProfile, BusinessProfilePublic } from '~/ts/types/businessProfile.types'
import { JobTabs } from '~/ts/types/job.types'

const businessProfile = ref<BusinessProfilePublic>()
const activeTab = ref('start')

const topBenefits = computed(() => {
  return businessProfile.value?.BPBenefits.filter(benefit => benefit.benefitType === 'top')
})

const standardBenefits = computed(() => {
  return businessProfile.value?.BPBenefits.filter(benefit => benefit.benefitType === 'standard')
})

const visibleTeamMembers = computed(() => {
  return businessProfile.value?.BPTeams.filter(member => member.recInfo?.[0]?.recPublish)
})

const bannerImage = computed(() => businessProfile.value?.banner || '/images/default-banner.png')

const logoImage = computed(() => businessProfile.value?.companyInfo[0].companyLogo || '/images/default-logo.svg')

const isVideo = (link: string) => {
  const extension = link.split('.').pop()?.toLowerCase()
  if (extension === 'mp4' || extension === 'webm' || extension === 'mov') {
    return true
  }

  // Basic MIME type check from file name, can be expanded
  const mimeTypePatterns = {
    video: ['mp4', 'webm', 'mov', 'ogg', 'avi'],
  }

  if (mimeTypePatterns.video.includes(extension || '')) {
    return true
  }

  return false
}

const firstRowToShow = computed(() => {
  if (page.value == 1) return 0
  const row = (page.value - 1) * 10
  return row
})

const handlePageChange = async (newPage: number) => {
  page.value = newPage
  await jobStore.getOpenJobs({ companyName: businessProfile.value?.companyInfo[0].compName, page: newPage, count: 10 })
}

onMounted(async () => {
  try {
    const route = useRoute('recruiter-businessProfilePublic-id')
    const id = route.params.id as string
    const auth = authStore.verification_token
    const isRecruiterOwnProfile =
      !!auth && authStore.isRecruiter && recruiterInfo.value?.corporateInfo?.companyId === id

    if (isRecruiterOwnProfile) {
      // Recruiter previewing their own profile: use the private authenticated endpoint
      // so that saved-but-not-yet-published data (banner, slogan, etc.) is always visible.
      await businessProfileStore.getProfile()
      const profile = businessProfileStore.businessProfileInfo
      if (profile) {
        businessProfile.value = {
          ...profile,
          BPTeams: profile.BpTeams as any,
          companyInfo: [
            {
              _id: { ['$oid']: '' } as any,
              compName: recruiterInfo.value!.corporateInfo.compName,
              companyLogo: recruiterInfo.value!.corporateInfo.companyLogo,
            },
          ],
        } as BusinessProfilePublic
        const compName = recruiterInfo.value?.corporateInfo?.compName
        if (compName) {
          await jobStore.getOpenJobs({ companyName: compName, page: 1, count: 10 })
        }
      }
    } else {
      // Public / candidate view: use the public endpoint which only returns published profiles
      const res = await businessProfileStore.getPublicProfile(id, auth ? false : true)
      if (res && res.companyInfo.length)
        await jobStore.getOpenJobs({ companyName: res!.companyInfo[0].compName, page: 1, count: 10 })
      businessProfile.value = businessProfileStore.businessProfilePublic
    }
  } catch (err) {
    console.error('Error fetching public business profile:', err)
  }
})
</script>

<template>
  <div class="public-business-profile">
    <div class="relative">
      <img :src="bannerImage" alt="Banner" class="h-48 w-full rounded-t-lg object-cover" />
      <div class="absolute -bottom-12 left-8 rounded-full bg-white p-2 shadow-md">
        <img :src="logoImage" alt="Logo" class="h-24 w-24 rounded-full object-contain" />
      </div>
      <NuxtLink
        to="/recruiter/businessProfile/aboutUs"
        class="absolute bottom-4 right-4 rounded bg-white px-4 py-2 text-sm shadow hover:bg-gray-100"
      >
        Admin View
      </NuxtLink>
    </div>

    <div class="mt-4 text-center text-gray-700">
      <p>{{ businessProfile?.slogun }}</p>
    </div>

    <div class="mt-16">
      <div class="flex justify-center space-x-6 border-b bg-white pb-2">
        <button
          v-for="tab in ['start', 'about', 'jobs', 'team', 'inside']"
          :key="tab"
          @click="activeTab = tab"
          :class="[
            'px-4 py-2 text-xl capitalize',
            activeTab === tab ? 'border-b-2 border-primary font-semibold text-primary' : 'text-gray-500',
          ]"
        >
          {{ tab === 'about' ? 'About us' : tab }}
        </button>
      </div>

      <div class="flex">
        <!-- Left Section -->
        <div class="w-1/4 p-4">
          <!-- Top Benefits -->
          <BaseSection title="Top Benefits">
            <ul class="mt-4">
              <li v-for="benefit in topBenefits" :key="benefit._id.$oid" class="mb-2 flex items-center">
                <img class="mr-2 aspect-square w-8" :src="benefit.copyFilePath" />
                {{ $t(benefit.copyBenName) }}
              </li>
            </ul>
          </BaseSection>

          <!-- Dashboard -->
          <BaseSection title="Dashboard" class="mt-6">
            <div v-for="kpi in businessProfile?.BPKpi" :key="kpi._id.$oid" class="mb-2 mt-4">
              <p class="font-bold">{{ kpi.kpiValue }}</p>
              <p class="text-sm text-gray-500">{{ kpi.kpiName }}</p>
            </div>
          </BaseSection>

          <!-- Social -->
          <BaseSection class="mt-6">
            <div class="flex justify-center space-x-4">
              <BPSocialItem
                v-for="social in businessProfile?.BPSocial"
                :key="social._id.$oid"
                :icon="social.socialType"
                :url="social.socialLink"
              />
            </div>
          </BaseSection>
        </div>

        <!-- Right Section -->
        <div class="w-3/4 p-4">
          <div class="tab-content">
            <!-- Start Tab -->
            <div class="flex flex-col gap-4" v-if="activeTab === 'start'">
              <BaseSection title="Benefits">
                <div class="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                  <div
                    v-for="benefit in standardBenefits"
                    :key="benefit._id.$oid"
                    class="flex flex-col items-center text-center"
                  >
                    <img class="h-16 w-16 object-contain" :src="benefit.copyFilePath" :alt="benefit.copyBenName" />
                    <span class="mt-2 text-sm">{{ $t(benefit.copyBenName) }}</span>
                  </div>
                </div>
              </BaseSection>
              <BaseSection title="Jobs">
                <JobSearchResults
                  :results="jobResults"
                  :add-to-bookmarks="() => {}"
                  :remove-bookmark="() => {}"
                  :marked-jobs="[]"
                  :tab="JobTabs.JOBS"
                  :show-options="false"
                />
                <BasePaginator
                  v-if="jobResults.length"
                  :rows="10"
                  :first="firstRowToShow"
                  :totalRecords="jobsCount"
                  @page="(event: any) => handlePageChange(+event.page + 1)"
                />
              </BaseSection>
              <BaseSection title="Team">
                <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <RecruiterBusinessProfileTeamCard
                    v-for="member in visibleTeamMembers"
                    :key="member._id.$oid"
                    :member="member"
                    public
                  />
                </div>
              </BaseSection>
              <BaseSection title="Inside">
                <div class="mt-4 grid grid-cols-4 gap-4">
                  <div
                    v-for="media in businessProfile?.BPInside"
                    :key="media._id.$oid"
                    class="relative aspect-square overflow-clip rounded-lg"
                  >
                    <BaseVideoPlayer v-if="isVideo(media.filePath)" :video-url="media.filePath" class="h-full w-full" />
                    <div
                      v-else
                      class="col-span-1 aspect-square rounded-lg bg-cover bg-center"
                      :style="{ 'background-image': 'url(' + media.filePath + ')' }"
                    ></div>
                  </div>
                </div>
              </BaseSection>
            </div>

            <!-- About Us Tab -->
            <div v-else-if="activeTab === 'about'">
              <BaseEditor :defaultValue="businessProfile?.aboutUs" readonly :pt="{ toolbar: 'hidden' }" />
            </div>

            <!-- Jobs Tab -->
            <div v-else-if="activeTab === 'jobs'">
              <BaseSection title="Jobs">
                <JobSearchResults
                  :results="jobResults"
                  :add-to-bookmarks="() => {}"
                  :remove-bookmark="() => {}"
                  :marked-jobs="[]"
                  :tab="JobTabs.JOBS"
                  :show-options="false"
                />
                <BasePaginator
                  v-if="jobResults.length"
                  :rows="10"
                  :first="firstRowToShow"
                  :totalRecords="jobsCount"
                  @page="(event: any) => handlePageChange(+event.page + 1)"
                />
              </BaseSection>
            </div>

            <!-- Team Tab -->
            <div v-else-if="activeTab === 'team'">
              <BaseSection>
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <RecruiterBusinessProfileTeamCard
                    v-for="member in visibleTeamMembers"
                    :key="member._id.$oid"
                    :member="member"
                    public
                  />
                </div>
              </BaseSection>
            </div>

            <!-- Inside Tab -->
            <div v-else-if="activeTab === 'inside'">
              <BaseSection>
                <div class="grid grid-cols-4 gap-4">
                  <div
                    v-for="media in businessProfile?.BPInside"
                    :key="media._id.$oid"
                    class="relative aspect-square overflow-clip rounded-lg"
                  >
                    <BaseVideoPlayer v-if="isVideo(media.filePath)" :video-url="media.filePath" class="h-full w-full" />
                    <div
                      v-else
                      class="col-span-1 aspect-square rounded-lg bg-cover bg-center"
                      :style="{ 'background-image': 'url(' + media.filePath + ')' }"
                    ></div>
                  </div>
                </div>
              </BaseSection>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.public-business-profile {
  @apply mx-auto my-10 max-w-6xl rounded-lg pb-8 shadow-md;
}
</style>
