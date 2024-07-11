import global from './global.json'
import signup from './signup.json'
import footer from './footer.json'
import aboutUs from './aboutUs.json'
import candidate from './candidate.json'

export default defineI18nLocale(async () => {
  return {
    global,
    signup,
    footer,
    aboutUs,
    candidate
  }
})
