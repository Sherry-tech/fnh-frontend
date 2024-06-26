<template>
  <div class="bg-surface-50 border-t">
    <div v-if="showFooter">
      <div class="container mx-auto px-4">
        <div class="flex flex-wrap justify-center mb-6">
          <div class="w-full md:w-1/3 p-3">
            <div v-if="!companyInfo || !companyInfo.corporateIdentityStyle">
              <h6 class="text-lg font-bold">
                {{ $t('Company') }}
              </h6>
              <div>
                <!-- <router-link v-if="!isProd" class="text-gray-800 block" :to="{ name: 'about-us' }">{{
                  $t('About Us')
                }}</router-link> -->
                <a class="text-gray-800 block" href="https://metru.io/about">
                  {{ $t('About Us') }}
                </a>
              </div>
              <div>
                <!-- <router-link v-if="!isProd" class="text-gray-800 block" :to="{ name: 'press' }">{{
                  $t('Press')
                }}</router-link> -->
                <a class="text-gray-800 block" href="https://metru.io/press" 
                  >{{ $t('Press') }}
                </a>
              </div>
              <div>
                <a
                  v-if="isCandidateLP"
                  class="text-gray-800 block"
                  target="_blank"
                  :href="
                    !isProd
                      ? 'http://candidate-blog.metru.io/'
                      : 'https://metru.io/candidate-blog/candidate-blog-page'
                  "
                  >Candidate Blog</a
                >
                <a
                  v-else
                  class="text-gray-800 block"
                  target="_blank"
                  href="https://recruiter-blog.metru.io/"
                  >Recruiter Blog</a
                >
              </div>
            </div>
          </div>
          <div class="w-full md:w-1/3 p-3">
            <div>
              <h6 class="text-lg font-bold">
                {{ $t('Information') }}
              </h6>
              <div>
                <!-- <router-link
                  v-if="!companyInfo || !companyInfo.corporateIdentityStyle"
                  class="text-gray-800 block"
                  :to="{ name: 'imprint' }"
                  >{{ $t('Imprint') }}</router-link
                > -->
                <a
                  class="text-gray-800 block"
                  target="_blank"
                  :href="companyInfo.companyImprints || '/imprint'"
                  >{{ $t('Imprint') }}</a
                >
              </div>
              <div>
                <!-- <router-link
                  v-if="!companyInfo || !companyInfo.corporateIdentityStyle"
                  class="text-gray-800 block"
                  :to="{ name: 'privacy-policy' }"
                  >{{ $t('Privacy Policy') }}</router-link
                >
                <a
                  v-else-if="isShowroomView"
                  class="text-gray-800 block"
                  target="_blank"
                  :href="companyInfo.showRoomPrivacyTerms || 'https://metru.io/privacy-policy'"
                  >{{ $t('Privacy Policy') }}</a
                > -->
                <a
                  class="text-gray-800 block"
                  target="_blank"
                  :href="companyInfo.companyPrivacy || '/privacy-policy'"
                  >{{ $t('Privacy Policy') }}</a
                >
              </div>
              <div>
                <!-- <router-link
                  v-if="!companyInfo || !companyInfo.corporateIdentityStyle"
                  class="text-gray-800 block"
                  :to="{ name: 'terms-and-conditions' }"
                  >{{ $t('Terms & Conditions') }}</router-link
                >
                <a
                  v-else-if="isShowroomView"
                  class="text-gray-800 block"
                  target="_blank"
                  :href="
                    companyInfo.showRoomBusinessTerms || 'https://metru.io/terms-and-conditions'
                  "
                  >{{ $t('Terms & Conditions') }}</a
                > -->
                <a
                  class="text-gray-800 block"
                  target="_blank"
                  :href="companyInfo.companyTermsCondition || '/terms-and-conditions'"
                  >{{ $t('Terms & Conditions') }}</a
                >
              </div>
            </div>
          </div>
          <div class="w-full md:w-1/3 p-3">
            <div v-if="!companyInfo || !companyInfo.corporateIdentityStyle">
              <h6 class="text-lg font-bold">
                {{ $t('Studios') }}
              </h6>
              <div class="text-center">Köln</div>
              <div class="text-center">Berlin</div>
              <div class="text-center">Hamburg</div>
            </div>
          </div>
        </div>
        <!-- <div v-if="!companyInfo || !companyInfo.corporateIdentityStyle" class="flex flex-wrap justify-center">
          <div class="w-full md:w-1/3 p-3">
            <div>
              <h6 class="text-lg font-bold">
                <b>Jobvideo</b>
              </h6>
              <div class="flex justify-center">
                <div class="m-2">
                  <a
                    class="text-gray-800"
                    href="https://itunes.apple.com/de/app/metru-recruit/id1435189095?mt=8"
                    target="_blank"
                  >
                    <i class="fab fa-2x fa-apple"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div class="w-full md:w-1/3 p-3">
            <div>
              <h6 class="text-lg font-bold">
                {{ $t('Social Networks') }}
              </h6>
              <div class="flex justify-center">
                <div class="m-2">
                  <a
                    class="text-gray-800"
                    href="https://www.facebook.com/metru.germany/"
                    target="_blank"
                  >
                    <i class="fab fa-2x fa-facebook"></i>
                  </a>
                </div>
                <div class="m-2">
                  <a
                    class="text-gray-800"
                    href="https://www.youtube.com/channel/UCYtqSk_QrEoGGE3lggQWlEw"
                    target="_blank"
                  >
                    <i class="fab fa-2x fa-youtube"></i>
                  </a>
                </div>
                <div class="m-2">
                  <a
                    class="text-gray-800"
                    href="https://twitter.com/metruchannel"
                    target="_blank"
                  >
                    <img src="/assets/img/twitter-black.png" width="25" height="25" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div class="w-full md:w-1/3 p-3">
            <div>
              <h6 class="text-lg font-bold">
                <b>metru</b>
              </h6>
              <div class="flex justify-center">
                <div class="m-2">
                  <a
                    class="text-gray-800"
                    href="https://itunes.apple.com/ml/app/jobcode/id1271477183?mt=8&ign-mpt=uo%3D4"
                    target="_blank"
                  >
                    <i class="fab fa-2x fa-apple"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div> -->
      </div>
      <div class="border-t py-4">
        <div class="flex flex-wrap justify-center">
          <ul class="flex space-x-4">
            <li>
              <b>{{ $t('Languages') }}:</b>
            </li>
            <li>
              <a :class="{ 'font-bold': currLang === 'de' }" @click="changeAppLanguage('de')">{{
                $t('German')
              }}</a>
            </li>
            <!-- <li>
              <a
                :class="{ 'font-bold': currLang === 'fr' }"
                v-on:click="changeAppLanguage('fr')"
              >{{ $t('French') }}</a>
            </li>-->
            <li>
              <a :class="{ 'font-bold': currLang === 'en' }" @click="changeAppLanguage('en')">{{
                $t('English')
              }}</a>
            </li>
          </ul>
        </div>
        <p class="text-center mt-4">
          &copy; 2018 - {{ new Date().getFullYear() }} |
          <b>metru GmbH</b>
        </p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'footer-white',
  data() {
    return {
      showFooter: true,
      isCandidateLP: false,
    }
  },
  mounted() {
    this.checkFooterVisibility()
    this.checkIfCandidatePage()
  },
  computed: {
    currLang: function () {
      return 'en'
    },
    isShowroomView: function () {
      return this.$route.name === 'showroom'
    },
    isProd() {
      return false
    },
    companyInfo() {
      return {}
    }
  },
  methods: {
    checkIfCandidatePage: function () {
      this.isCandidateLP =
        localStorage.getItem('userType') === 'Candidate' ||
        this.$route.name === 'candidate' ||
        this.$route.name === 'closeup-landing' ||
        this.$route.name === 'job' ||
        this.$route.name === 'jobs'
    },
    checkFooterVisibility() {
      this.showFooter =
        this.$route.name !== 'candidate-profile' &&
        this.$route.name !== 'candidate-profiles' &&
        this.$route.name !== 'candidate-closeup-online' &&
        this.$route.name !== 'candidate-dossier'
    },
  },
}
</script>

<style scoped>
.icon {
  margin: 0.5rem;
}
</style>
