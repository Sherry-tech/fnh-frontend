import type { Config } from 'tailwindcss'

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
  plugins: [require('tailwindcss-primeui')],
}
