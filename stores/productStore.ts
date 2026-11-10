import { isAxiosError } from 'axios'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { productsRepository } from '~/repository/products'
import { mapPlans } from '~/utils/mapProducts'

export const useProductStore = defineStore('product', () => {
  const selectedPlan = ref<Record<string, any>>({})
  const step = ref('product')
  const { showError } = useMetruToast()
  const productsRepo = productsRepository()
  const subscriptionInfo = ref<Record<string, any>>({})
  const products = ref({
    'JobAd+': {
      plans: {},
      heading: 'JobAd +',
      bgImg: '/images/JA_bg.svg',
      param: 'JA',
      userOptions: [],
      // Message keys — RecruiterProductCard renders each through $t().
      features: [
        'recruiter.products.features.jobAdPlus.createJobvideo',
        'recruiter.products.features.jobAdPlus.reachCandidates',
        'recruiter.products.features.jobAdPlus.linkToJobAd',
        'recruiter.products.features.jobAdPlus.manageApplicants',
        'recruiter.products.features.jobAdPlus.inviteToInterview',
        'recruiter.products.features.jobAdPlus.compareCandidates',
        'recruiter.products.features.jobAdPlus.flatrateJobvideo',
        'recruiter.products.features.jobAdPlus.flatrateJobcode',
      ],
      featuresDes: {
        'JobAd flat': '90 days active, 180 days visible',
        'Jobcode Pro flat': '90 days active, 180 days visible',
        Jobvideo: 'to each JobAd- (reusable)',
        '3x Recruiter': '',
      },
    },
    'Jobcode Pro': {
      plans: {},
      bgImg: '/images/JC_bg.svg',
      heading: 'Jobcode Pro',
      param: 'JC',
      userOptions: [],
      features: [
        'recruiter.products.features.jobcodePro.jobAdPlusPackage',
        'recruiter.products.features.jobcodePro.communicationProfile',
        'recruiter.products.features.jobcodePro.skillsPicture',
        'recruiter.products.features.jobcodePro.fieldOfActivity',
        'recruiter.products.features.jobcodePro.objectivity',
        'recruiter.products.features.jobcodePro.flatrateAssessment',
      ],
      featuresDes: {
        'JobAd flat': '90 days active, 180 days visible',
        'Jobvideo flat': '90 days active + visible, reusable',
        'Jobcode flat': '90 days active, 180 day visible',
        '3x Recruiter': '',
      },
    },
    RS: {
      plans: {},
      bgImg: '/images/RS_bg.svg',
      heading: 'Recruiting Search',
      param: 'RS',
      userOptions: [],
      features: [
        'recruiter.products.features.recruitingSearch.globalRecruiting',
        'recruiter.products.features.recruitingSearch.talentPool',
        'recruiter.products.features.recruitingSearch.competitiveAdvantage',
        'recruiter.products.features.recruitingSearch.matching',
        'recruiter.products.features.recruitingSearch.culturalFit',
        'recruiter.products.features.recruitingSearch.personality',
        'recruiter.products.features.recruitingSearch.timeSaving',
        'recruiter.products.features.recruitingSearch.chat',
        'recruiter.products.features.recruitingSearch.videoInterview',
        'recruiter.products.features.recruitingSearch.recruiterAccess',
        'recruiter.products.features.recruitingSearch.compareCandidates',
        'recruiter.products.features.recruitingSearch.jobcode',
      ],
      featuresDes: [
        'Overview of candidates from different fields Invite promising candidates to your Jobcode.',
        '3x Recruiter',
      ],
    },
  })

  const updatePlans = async () => {
    try {
      const plans = await productsRepo.getPlans()
      console.log('plans: ', plans.data)
      const mappedData = mapPlans(plans.data)
      console.log('mappedData: ', mappedData)

      if (!mappedData) return

      const updatedProducts = { ...products.value }

      updatedProducts['JobAd+'].plans = mappedData.plans['JobAd+']
      updatedProducts['JobAd+'].userOptions = mappedData.userOptions['JobAd+']
      updatedProducts['Jobcode Pro'].plans = mappedData.plans['Jobcode Pro']
      updatedProducts['Jobcode Pro'].userOptions = mappedData.userOptions['Jobcode Pro']
      updatedProducts['RS'].plans = mappedData.plans['RS']
      updatedProducts['RS'].userOptions = mappedData.userOptions['RS']

      products.value = updatedProducts
    } catch (error) {
      console.error('Failed to fetch plans:', error)
    }
  }

  const updateStep = (newStep: string) => {
    console.log('newStep: ', newStep)
    step.value = newStep
  }

  const updateSelectedPlan = (plan: any) => {
    console.log('plan: ', plan)
    selectedPlan.value = plan
  }

  const getSubscriptionDetails = async (id: string) => {
    try {
      const res = await productsRepo.subscriptionInfo(id)
      const updatedInfo: Record<string, any> = {}
      updatedInfo[id] = res.data
      subscriptionInfo.value = { ...subscriptionInfo.value, ...updatedInfo }
    } catch (e) {
      if (isAxiosError(e)) {
        console.error('ERROR')
        throw e
      }
    }
  }

  const createSubscription = async (data: any) => {
    try {
      const res = await productsRepo.createSubscription(data)
      return res.data
    } catch (e) {
      if (isAxiosError(e)) {
        showError({ message: 'There is a warning' })
        throw e
      }
      throw e
    }
  }

  const updateSubscription = async (data: any) => {
    try {
      const res = await productsRepo.updateSubscription(data)
      return res.data
    } catch (e) {
      if (isAxiosError(e)) {
        showError({ message: 'There is a warning' })
        throw e
      }
      throw e
    }
  }

  const cancelSubscription = async (id: string) => {
    try {
      await productsRepo.cancelSubscription(id)
    } catch (e) {
      if (isAxiosError(e)) {
        showError({ message: 'There is a warning' })
        throw e
      }
    }
  }

  return {
    selectedPlan,
    step,
    updateStep,
    updateSelectedPlan,
    createSubscription,
    updateSubscription,
    cancelSubscription,
    getSubscriptionDetails,
    subscriptionInfo,
    products,
    updatePlans,
  }
})
