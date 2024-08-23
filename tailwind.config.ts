import type { Config } from 'tailwindcss'
import { addIconSelectors } from '@iconify/tailwind'

export default <Partial<Config>>{
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'secondary-50': 'var(--secondary-color-50)',
        'secondary-100': 'var(--secondary-color-100)',
        'secondary-200': 'var(--secondary-color-200)',
        'secondary-300': 'var(--secondary-color-300)',
        'secondary-400': 'var(--secondary-color-400)',
        'secondary-500': 'var(--secondary-color-500)',
        'secondary-600': 'var(--secondary-color-600)',
        'secondary-700': 'var(--secondary-color-700)',
        'secondary-800': 'var(--secondary-color-800)',
        'secondary-900': 'var(--secondary-color-900)',
        'secondary-950': 'var(--secondary-color-950)',
      },
    },
  },
  safelist: [
    'border-primary-500',
    'border-secondary-500',
    'border-red-500',
    'text-primary-500',
    'text-secondary-500',
    'text-red-500',
  ],
  plugins: [
    require('tailwindcss-primeui'),
    addIconSelectors({
      prefixes: ['ph', 'prime', 'fa6-brands'],
      iconSelector: '.{prefix}-{name}',
      extraMaskRules: {
        minWidth: '1.5em',
        width: '1.5em',
        minHeight: '1.5em',
        height: '1.5em',
      },
    }),
  ],
}
