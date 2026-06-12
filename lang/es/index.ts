import global from './global.json'
import signup from './signup.json'
import footer from './footer.json'
import admin from './admin.json'

export default defineI18nLocale(async () => {
  return {
    global,
    signup,
    footer,
    admin,
  }
})
