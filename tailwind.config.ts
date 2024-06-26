import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        secondary: 'var(--secondary-color)',
      },
    },
  },
  plugins: [require('tailwindcss-primeui')],
}
