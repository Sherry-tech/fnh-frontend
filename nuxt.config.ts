// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  devtools: { enabled: true },
  typescript: {
    strict: true,
  },
  modules: [
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/i18n',
    'dayjs-nuxt',
    '@primevue/nuxt-module',
    'nuxt-typed-router',
    'nuxt-viewport',
    '@vee-validate/nuxt',
    '@vueuse/nuxt',
    'nuxt-svgo',
    '@pinia-plugin-persistedstate/nuxt',
    '@nuxt/eslint',
  ],
  svgo: {
    autoImportPath: false,
    defaultImport: 'url_encode',
  },
  ssr: false,
  runtimeConfig: {
    public: {
      apiUrl: process.env.API_URL,
    },
  },
  hooks: {
    'prerender:routes'({ routes }) {
      routes.clear() // Do not generate any routes (except the defaults)
    },
    // 'pages:extend'(pages) {
    //   pages.push({
    //     name: 'ci-signup',
    //     path: '/:id/singup',
    //     file: '~/pages/signup.vue',
    //   })
    // },
  },
  piniaPersistedstate: {
    storage: 'localStorage',
  },
  tailwindcss: {
    cssPath: '@/assets/scss/tailwind.scss',
    configPath: '@/tailwind.config.ts',
  },
  css: ['@/assets/scss/base.scss', 'primeicons/primeicons.css'],
  primevue: {
    importTheme: { from: '@/themes/metruTheme.ts' },
    components: {
      include: '*',
      prefix: 'Prime',
    },
  },
})
