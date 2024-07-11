// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  devtools: { enabled: true },

  // app: {
  //   // pageTransition: { name: 'page', mode: 'out-in' }
  // },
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
    '@formkit/auto-animate/nuxt',
  ],

  svgo: {
    autoImportPath: false,
    defaultImport: 'url_encode',
  },

  ssr: false,

  runtimeConfig: {
    public: {
      apiUrl: process?.env?.API_URL,
    },
  },

  hooks: {
    'prerender:routes'({ routes }) {
      routes.clear() // Do not generate any routes (except the defaults)
    },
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
        iso: 'en-US',
        name: 'English',
        file: 'en/index.ts',
      },
      {
        code: 'de',
        iso: 'de-DE',
        name: 'German',
        file: 'de/index.ts',
      },
      {
        code: 'es',
        iso: 'es-ES',
        name: 'Spanish',
        file: 'es/index.ts',
      },
    ],
    lazy: true,
    langDir: 'lang',
    strategy: 'no_prefix',
    defaultLocale: 'en',
    vueI18n: './i18n.config.ts', // Reference the Vue I18n config file
  },

  tailwindcss: {
    cssPath: '@/assets/scss/tailwind.scss',
    configPath: '@/tailwind.config.ts',
  },

  css: ['@/assets/scss/base.scss', 'primeicons/primeicons.css'],

  primevue: {
    importTheme: { from: '@/themes/metruTheme.ts' },
    components: {
      include: [
        'Button',
        'Checkbox',
        'InputText',
        'Password',
        'IconField',
        'InputIcon',
        'Select',
        'MenuBar',
        'Toast',
        'Dialog',
        'Card',
        'Menu',
        'Divider',
        'ProgressBar',
        'ProgressSpinner',
				'TabMenu',
				'Image',
				'Accordion',
				'AccordionPanel',
			  'AccordionHeader',
				'AccordionContent',
				'TieredMenu',
      ],
      prefix: 'Prime',
    },
  },

  compatibilityDate: '2024-07-10',
})