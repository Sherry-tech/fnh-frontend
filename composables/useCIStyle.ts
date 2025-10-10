import { palette } from '@primevue/themes'

export default function useCIStyle() {
  type Pallete = { [key: string]: string }

  const defaultPrimaryPallete: Pallete = {
    50: '#ffffff',
    100: '#fffffe',
    200: '#feeed7',
    300: '#fcddaf',
    400: '#fbcd88',
    500: '#fabc60',
    600: '#f8a52a',
    700: '#e38a07',
    800: '#ac6905',
    900: '#764804',
    950: '#5b3703',
  }

  const defaultSecondaryPallete: Pallete = {
    50: '#e6f6f9',
    100: '#caecf2',
    200: '#95dae5',
    300: '#60c7d7',
    400: '#31b0c4',
    500: '#248291',
    600: '#1c6772',
    700: '#154d56',
    800: '#0e3339',
    900: '#071a1d',
    950: '#040f10',
  }

  const applyCIColor = (colors: { primary: string; secondary: string }) => {
    const ciPrimaryPallete = palette(colors.primary)
    const ciSecondaryPallete = palette(colors.secondary)

    for (const key in ciPrimaryPallete as Record<number, string>) {
      useCssVar(`--primary-color-${key}`).value = ciPrimaryPallete[key]
      useCssVar(`--secondary-color-${key}`).value = ciSecondaryPallete[key]
    }
  }

  const applyDefaultColor = () => {
    for (const key in defaultPrimaryPallete) {
      useCssVar(`--primary-color-${key}`).value = defaultPrimaryPallete[key]
      useCssVar(`--secondary-color-${key}`).value = defaultSecondaryPallete[key]
    }
  }

  return {
    applyCIColor,
    applyDefaultColor,
  }
}
