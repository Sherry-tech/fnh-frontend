import global from './global.json'
import signup from './signup.json'
import footer from './footer.json'

export default defineI18nLocale(async () => {
  return {
    global,
    signup,
    footer,
  }
})
