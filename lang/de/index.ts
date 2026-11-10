import global from './global.json'
import signup from './signup.json'
import footer from './footer.json'
import aboutUs from './aboutUs.json'
import candidate from './candidate.json'
import candidateProfileFaq from './candidateProfileFaq.json'
import closeupFaq from './closeupFaq.json'
import jobInterviewFaq from './jobInterviewFaq.json'
import metruJobsFaq from './metruJobsFaq.json'
import recruiterFaq from './recruiterFaq.json'
import industryList from './industryList.json'
import graduationTypes from './graduationTypes.json'
import careerStage from './careerStage.json'
import jobManagement from './jobManagement.json'
import employeeNumbers from './employeeNumbers.json'
import employmentTypes from './employmentTypes.json'
import candidateManagement from './candidateManagement.json'
import fieldsOfActivity from './fieldsOfActivity.json'
import languageList from './languageList.json'
import CU from './CU.json'
import recruitingSearch from './recruitingSearch.json'
import languageExpertLevel from './languageExpertLevel.json'
import businessProfile from './businessProfile.json'
import emails from './emails.json'
import progressFlow from './progressFlow.json'
import recruiter from './recruiter.json'
import showroom from './showroom.json'
import admin from './admin.json'
import videoInterview from './videoInterview.json'

export default defineI18nLocale(async () => {
  return {
    global,
    signup,
    footer,
    aboutUs,
    candidate,
    candidateProfileFaq,
    closeupFaq,
    jobInterviewFaq,
    metruJobsFaq,
    recruiterFaq,
    candidateManagement,
    recruitingSearch,
    CU,
    jobManagement,
    recruiter,
    showroom,
    admin,
    videoInterview,
    // All lists don't use tokens because we need to match exact string saved in DB for TL.
    ...industryList,
    ...graduationTypes,
    ...careerStage,
    ...employeeNumbers,
    ...employmentTypes,
    ...fieldsOfActivity,
    ...languageList,
    ...languageExpertLevel,
    ...businessProfile,
    ...emails,
    ...progressFlow,
  }
})
