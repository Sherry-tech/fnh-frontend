// https://nuxt.com/docs/api/configuration/nuxt-config
import path from 'path'

export default defineNuxtConfig({
  devtools: { enabled: true },
  experimental: {
    typedPages: true,
  },
  nitro: {
    output: {
      // Sets the main output directory to .output
      dir: '.output',
      // Sets the directory for static files within the main output dir to '.output/dist'
      publicDir: path.join(__dirname, '.output/dist'),
    },
  },
  vite: {
    optimizeDeps: {
      esbuildOptions: {
        target: 'es2022',
        supported: {
          'top-level-await': true,
        },
      },
    },
    esbuild: {
      target: 'es2022',
    },
    build: {
      target: 'es2022',
    },
  },
  typescript: {
    strict: true,
  },
  modules: [
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/i18n',
    'dayjs-nuxt',
    '@primevue/nuxt-module',
    'nuxt-viewport',
    '@vee-validate/nuxt',
    '@vueuse/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
    '@nuxt/eslint',
    '@formkit/auto-animate/nuxt',
    // 'nuxt-svgo-loader',
    'nuxt-svgo',
  ],

  ssr: false,
  runtimeConfig: {
    public: {
      apiUrl: process?.env?.API_URL,
      isProd: process?.env?.API_URL?.includes('find-hire.de'),
      // Optional. Set it to run AI-summary translation through the billed
      // Google Cloud Translation API; without it `utils/googleTranslate.ts`
      // falls back to the keyless endpoint.
      googleTranslateApiKey: process?.env?.GOOGLE_TRANSLATE_API_KEY,
    },
  },
  hooks: {
    'prerender:routes'({ routes }) {
      routes.clear() // Do not generate any routes (except the defaults)
    },
  },
  // router: {
  //   options: {
  //     scrollBehaviorType: 'smooth'
  //   }
  // },
  svgo: {
    autoImportPath: false,
    defaultImport: 'component',
  },
  dayjs: {
    plugins: ['relativeTime', 'utc', 'timezone', 'duration', 'customParseFormat'],
  },
  piniaPersistedstate: {
    storage: 'localStorage',
  },
  i18n: {
    // https://phrase.com/blog/posts/nuxt-js-tutorial-i18n/
    // https://github.com/nuxt-modules/i18n/issues/2145
    // https://github.com/nuxt-modules/i18n/issues/2950
    locales: [
      {
        code: 'en',
        language: 'en-US',
        name: 'English',
        file: 'en/index.ts',
      },
      {
        code: 'de',
        language: 'de-DE',
        name: 'German',
        file: 'de/index.ts',
      },
      {
        code: 'es',
        language: 'es-ES',
        name: 'Spanish',
        file: 'es/index.ts',
      },
    ],
    lazy: true,
    langDir: 'lang',
    strategy: 'no_prefix',
    defaultLocale: 'en',
    vueI18n: './i18n.config.ts', // Reference the Vue I18n config file
    compilation: {
      strictMessage: false,
    },
  },
  tailwindcss: {
    cssPath: '@/assets/scss/tailwind.scss',
    configPath: '@/tailwind.config.ts',
  },
  css: ['@/assets/scss/base.scss', 'primeicons/primeicons.css'],
  primevue: {
    importTheme: { from: '@/themes/metruTheme.ts' },
    components: {
      prefix: 'Prime',
    },
    composables: {
      exclude: ['useConfirm'],
    },
  },
  compatibilityDate: '2024-08-03',
})
