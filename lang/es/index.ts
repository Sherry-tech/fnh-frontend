import global from './global.json'
import signup from './signup.json'
import footer from './footer.json'
import admin from './admin.json'
// Partial bundle — only the AI evaluation keys are translated so far, the rest
// of `candidateManagement.*` still falls back to `en` per key.
import candidateManagement from './candidateManagement.json'
import videoInterview from './videoInterview.json'

export default defineI18nLocale(async () => {
  return {
    global,
    signup,
    footer,
    admin,
    candidateManagement,
    videoInterview,
  }
})
