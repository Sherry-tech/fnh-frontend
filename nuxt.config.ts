// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [
    '@pinia/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/i18n',
    'dayjs-nuxt',
    '@primevue/nuxt-module',
    'nuxt-typed-router',
    'nuxt-viewport',
    '@vee-validate/nuxt',
    ['@nuxt/eslint', {/* config object */}]
  ],
  ssr: false,
  hooks: {
    'prerender:routes'({ routes }) {
      routes.clear() // Do not generate any routes (except the defaults)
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
      include: '*'
      // prefix: 'Prime',
    },
  },
})
