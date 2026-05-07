<template>
  <div class="border-t bg-surface-50">
    <div>
      <div class="p-12 2xl:container lg:px-60">
        <div class="grid grid-cols-4 gap-10 md:grid-cols-12">
          <template v-for="item in footerLinkSection" :key="item.header">
            <div class="col-span-4 text-center">
              <div v-if="!item.hide">
                <h6 class="mb-3 text-lg font-medium">
                  {{ item.header }}
                </h6>
                <div v-for="link in item.links" :key="link.title" class="leading-6 text-surface-600">
                  <NuxtLink v-if="link.url" external :to="link.url" target="_blank" class="hover:text-secondary-500">{{
                    link.title
                  }}</NuxtLink>
                  <p v-else>{{ link.title }}</p>
                </div>
              </div>
            </div>
          </template>
          <template v-for="item in footerIconSection" :key="item.header">
            <div class="col-span-4 text-center md:mt-10">
              <div v-if="!item.hide">
                <h6 class="mb-3 text-lg font-medium">
                  {{ item.header }}
                </h6>
                <div class="flex justify-center gap-6 leading-6 text-surface-900">
                  <NuxtLink v-for="(link, index) in item.links" :key="index" external :to="link.url" target="_blank"
                    ><BaseIcon :class="link.icon" class="text-2xl"
                  /></NuxtLink>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
      <PrimeDivider />
      <div class="grid grid-cols-4 gap-10 py-4 2xl:container md:grid-cols-12 2xl:px-60">
        <div class="col-span-4 mx-auto lg:mx-0 2xl:ml-auto">
          <LanguageSelector />
        </div>
        <p class="col-span-4 mt-4 text-center">
          &copy; 2018 - {{ new Date().getFullYear() }} |
          <b>Find & Hire GmbH</b>
        </p>
        <span class="col-span-4 mt-4 text-center" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { isCandidate } = useAuthStore()
const isProd = useIsProd()

const companyInfo = reactive({
  corporateIdentityStyle: false,
  companyImprints: '',
  companyPrivacy: '',
  companyTermsCondition: '',
  showRoomPrivacyTerms: '',
  showRoomBusinessTerms: '',
})

const footerLinkSection = computed(
  () =>
    [
      {
        header: t('footer.company.header'),
        hide: !!companyInfo.corporateIdentityStyle,
        links: [
          { title: t('footer.company.about'), url: isProd ? t('/aboutUs') : 'https://find-hire.com/about' },
          { title: t('footer.company.press'), url: isProd ? t('/press') : 'https://find-hire.com/press' },
          {
            title: isCandidate ? t('footer.company.candidateBlog') : t('footer.company.recruiterBlog'),
            url: !isCandidate
              ? 'https://recruiter-blog.find-hire.com/'
              : isProd
                ? 'http://candidate-blog.find-hire.com/'
                : 'https://find-hire.com/candidate-blog/candidate-blog-page',
          },
        ],
      },
      {
        header: t('footer.info.header'),
        links: [
          { title: t('footer.info.imprint'), url: companyInfo.companyImprints || 'https://find-hire.com/imprint' },
          {
            title: t('footer.info.privacy'),
            url:
              companyInfo.showRoomPrivacyTerms || companyInfo.companyPrivacy || 'https://find-hire.com/privacy-policy',
          },
          {
            title: t('footer.info.terms'),
            url:
              companyInfo.showRoomBusinessTerms ||
              companyInfo.companyTermsCondition ||
              'https://find-hire.com/terms-and-conditions',
          },
        ],
      },
      {
        header: t('footer.studios.header'),
        hide: !!companyInfo.corporateIdentityStyle,
        links: [
          { title: t('footer.studios.köln') },
          { title: t('footer.studios.berlin') },
          { title: t('footer.studios.hamburg') },
        ],
      },
    ] as { header: string; hide?: boolean; links: { title: string; url?: string }[] }[],
)

const footerIconSection = computed(
  () =>
    [
      {
        header: t('footer.jobvideo'),
        hide: !!companyInfo.corporateIdentityStyle,
        links: [{ icon: 'fa6-brands-apple', url: 'https://itunes.apple.com/de/app/metru-recruit/id1435189095?mt=8' }],
      },
      {
        header: t('footer.social'),
        hide: !!companyInfo.corporateIdentityStyle,
        links: [
          {
            icon: 'fa6-brands-instagram',
            url: 'https://www.instagram.com/f_and_h_germany?igsh=YjUyZXYxcWdtemQ5&utm_source=qr',
          },
          { icon: 'fa6-brands-facebook', url: 'https://www.facebook.com/profile.php?id=61589512405812' },
          { icon: 'fa6-brands-linkedin', url: 'https://www.linkedin.com/company/find-and-hire-people/' },
        ],
      },
      {
        header: t('footer.metru'),
        hide: !!companyInfo.corporateIdentityStyle,
        links: [
          { icon: 'fa6-brands-apple', url: 'https://itunes.apple.com/ml/app/jobcode/id1271477183?mt=8&ign-mpt=uo%3D4' },
        ],
      },
    ] as { header: string; hide?: boolean; links: { icon: string; url: string }[] }[],
)
</script>
