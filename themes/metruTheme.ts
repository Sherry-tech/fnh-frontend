// https://primevue.org/theming/styled/

import { definePreset } from '@primevue/themes'
import Aura from '@primevue/themes/aura'

const MetruPreset = definePreset(Aura, {
  primitive: {
    metruMango: {
      50: '#FFFFFF',
      100: '#FFFFFE',
      200: '#FEEED7',
      300: '#FCDDAF',
      400: '#FBCD88',
      500: '#FABC60',
      600: '#F8A52A',
      700: '#E38A07',
      800: '#AC6905',
      900: '#764804',
      950: '#5B3703',
    },
    metruBlue: {
      50: '#E6F6F9',
      100: '#CAECF2',
      200: '#95DAE5',
      300: '#60C7D7',
      400: '#31B0C4',
      500: '#248291',
      600: '#1C6772',
      700: '#154D56',
      800: '#0E3339',
      900: '#071A1D',
      950: '#040F10',
    },
  },
  semantic: {
    primary: {
      50: '{metruMango.50}',
      100: '{metruMango.100}',
      200: '{metruMango.200}',
      300: '{metruMango.300}',
      400: '{metruMango.400}',
      500: '{metruMango.500}',
      600: '{metruMango.600}',
      700: '{metruMango.700}',
      800: '{metruMango.800}',
      900: '{metruMango.900}',
      950: '{metruMango.950}',
    },
    secondary: {
      50: '{metruBlue.50}',
      100: '{metruBlue.100}',
      200: '{metruBlue.200}',
      300: '{metruBlue.300}',
      400: '{metruBlue.400}',
      500: '{metruBlue.500}',
      600: '{metruBlue.600}',
      700: '{metruBlue.700}',
      800: '{metruBlue.800}',
      900: '{metruBlue.900}',
      950: '{metruBlue.950}',
    },
  },
  components: {
    menubar: {
      colorScheme: {
        light: {
          root: {
            background: '{metruBlue.500}',
          },
          item: {
            color: '{surface.0}',
          },
        },
        dark: {
          root: {
            background: '{surface.900}',
          },
        },
      },
    },
  },
})

export default {
  preset: MetruPreset,
  options: {
    darkModeSelector: '.p-dark',
  },
}
