import global from './global.json'
import signup from './signup.json'
import footer from './footer.json'
import aboutUs from './aboutUs.json'
import candidate from './candidate.json'
import candidateProfileFaq from './candidateProfileFaq.json'
import closeupFaq from './closeupFaq.json'
import jobInterviewFaq from './jobInterviewFaq.json'
import metruJobsFaq from './metruJobsFaq.json'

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
  }
})
