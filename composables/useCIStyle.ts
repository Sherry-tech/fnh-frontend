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

  // Label colour that stays readable on a primary-500 fill: near-black or white, whichever contrasts more
  // (WCAG relative luminance). White on the default #fabc60 is only 1.7:1; #111827 is 10.5:1.
  // Exposed as --primary-contrast-color; so far only the new mobile interview screens use it.
  const readableTextOn = (hex: string) => {
    const channels = hex
      .replace('#', '')
      .match(/.{2}/g)
      ?.slice(0, 3)
      .map(channel => parseInt(channel, 16) / 255)
    if (!channels || channels.length < 3 || channels.some(Number.isNaN)) return '#ffffff'
    const [r, g, b] = channels.map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
    const DARK_LUMINANCE = 0.0092 // #111827
    return (luminance + 0.05) / (DARK_LUMINANCE + 0.05) >= 1.05 / (luminance + 0.05) ? '#111827' : '#ffffff'
  }

  const applyCIColor = (colors: { primary: string; secondary: string }) => {
    const ciPrimaryPallete = palette(colors.primary)
    const ciSecondaryPallete = palette(colors.secondary)

    for (const key in ciPrimaryPallete as Record<number, string>) {
      useCssVar(`--primary-color-${key}`).value = ciPrimaryPallete[key]
      useCssVar(`--secondary-color-${key}`).value = ciSecondaryPallete[key]
    }
    useCssVar('--primary-contrast-color').value = readableTextOn((ciPrimaryPallete as Record<number, string>)[500])
  }

  const applyDefaultColor = () => {
    for (const key in defaultPrimaryPallete) {
      useCssVar(`--primary-color-${key}`).value = defaultPrimaryPallete[key]
      useCssVar(`--secondary-color-${key}`).value = defaultSecondaryPallete[key]
    }
    useCssVar('--primary-contrast-color').value = readableTextOn(defaultPrimaryPallete[500])
  }

  return {
    applyCIColor,
    applyDefaultColor,
  }
}
