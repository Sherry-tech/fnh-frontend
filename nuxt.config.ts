// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  devtools: { enabled: true },

  experimental: {
    typedPages: true,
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
    },
  },
  hooks: {
    'prerender:routes'({ routes }) {
      routes.clear() // Do not generate any routes (except the defaults)
    },
  },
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
  css: ['@/assets/scss/base.scss'],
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
        'Divider',
        'Paginator',
        'Skeleton',
        'ToggleSwitch',
        'ToolTip',
        'Dialog',
        'Slider',
        'Stepper',
        'StepList',
        'StepPanels',
        'StepItem',
        'Step',
        'StepPanel',
      ],
      prefix: 'Prime',
    },
    composables: {
      exclude: ['useConfirm'],
    },
  },
  compatibilityDate: '2024-08-03',
})
