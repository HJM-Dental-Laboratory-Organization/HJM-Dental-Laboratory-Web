import { useTheme } from '../context/ThemeContext'

/**
 * "Clinic Paper" design system.
 *
 * - Warm paper background + white cards (easy on aging eyes, no harsh pure-white glare)
 * - Deep teal brand shell, readable serif headings, large 18px body text
 * - Every text/background pair is >= 4.5:1 contrast (WCAG AA); key pairs exceed 7:1
 * - Status is never conveyed by colour alone (always icon + text as well)
 */

export interface DesignColors {
  bg: string
  surface: string
  surfaceAlt: string
  sunken: string
  border: string
  borderStrong: string
  text: string
  textSoft: string
  textMute: string
  primary: string
  primaryHover: string
  primarySoft: string
  onPrimary: string
  success: string
  successSoft: string
  warning: string
  warningSoft: string
  danger: string
  onDanger: string
  dangerSoft: string
  info: string
  infoSoft: string
  focus: string
  shadow: string
  navBg: string
  navText: string
  navMute: string
  navHover: string
  navActiveBg: string
  navActiveText: string
}

export const lightColors: DesignColors = {
  bg: '#F3EFE6',
  surface: '#FFFFFF',
  surfaceAlt: '#F9F6EF',
  sunken: '#ECE6D8',
  border: '#D9D2C2',
  borderStrong: '#8C8676',
  text: '#1C2B2D',
  textSoft: '#40504F',
  textMute: '#5B6767',
  primary: '#0B6B63',
  primaryHover: '#085650',
  primarySoft: '#DDF0EC',
  onPrimary: '#FFFFFF',
  success: '#17753A',
  successSoft: '#DFF3E5',
  warning: '#8F4A00',
  warningSoft: '#FCEBCF',
  danger: '#B3261E',
  onDanger: '#FFFFFF',
  dangerSoft: '#FBE3E0',
  info: '#1F4FA3',
  infoSoft: '#E1EAFB',
  focus: '#C2570C',
  shadow: '0 1px 2px rgba(28,43,45,0.06), 0 8px 22px rgba(28,43,45,0.07)',
  navBg: '#0C3B38',
  navText: '#EAF5F2',
  navMute: '#A9CBC5',
  navHover: 'rgba(255,255,255,0.12)',
  navActiveBg: '#FBF8F1',
  navActiveText: '#0C3B38',
}

export const darkColors: DesignColors = {
  bg: '#0F1A1B',
  surface: '#172426',
  surfaceAlt: '#1D2C2F',
  sunken: '#0B1314',
  border: '#2F4447',
  borderStrong: '#6E8A8D',
  text: '#EEF5F4',
  textSoft: '#B9CACB',
  textMute: '#93A8A9',
  primary: '#3CC9B8',
  primaryHover: '#5BD8C9',
  primarySoft: '#14403C',
  onPrimary: '#06201D',
  success: '#5BD38A',
  successSoft: '#173A27',
  warning: '#F2B24A',
  warningSoft: '#3F2D0E',
  danger: '#FF8A80',
  onDanger: '#2A0B09',
  dangerSoft: '#4A1F1C',
  info: '#8AB4FF',
  infoSoft: '#1B2B4D',
  focus: '#FFB454',
  shadow: '0 1px 2px rgba(0,0,0,0.4), 0 8px 22px rgba(0,0,0,0.35)',
  navBg: '#0A1213',
  navText: '#EEF5F4',
  navMute: '#8FA9AB',
  navHover: 'rgba(255,255,255,0.10)',
  navActiveBg: '#EEF5F4',
  navActiveText: '#0A1213',
}

export const fonts = {
  display: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif",
  body: "'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif",
}

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export function toneColors(c: DesignColors, tone: Tone): { fg: string; bg: string } {
  switch (tone) {
    case 'success':
      return { fg: c.success, bg: c.successSoft }
    case 'warning':
      return { fg: c.warning, bg: c.warningSoft }
    case 'danger':
      return { fg: c.danger, bg: c.dangerSoft }
    case 'info':
      return { fg: c.info, bg: c.infoSoft }
    case 'neutral':
      return { fg: c.textSoft, bg: c.sunken }
    default:
      return { fg: c.primary, bg: c.primarySoft }
  }
}

/** Access the active palette. Use instead of re-declaring colours in each component. */
export function useDesign() {
  const { darkMode } = useTheme()
  return { c: darkMode ? darkColors : lightColors, darkMode, fonts }
}

const cssVarMap: Record<keyof DesignColors, string> = {
  bg: '--bg',
  surface: '--surface',
  surfaceAlt: '--surface-alt',
  sunken: '--sunken',
  border: '--border',
  borderStrong: '--border-strong',
  text: '--text',
  textSoft: '--text-soft',
  textMute: '--text-mute',
  primary: '--primary',
  primaryHover: '--primary-hover',
  primarySoft: '--primary-soft',
  onPrimary: '--on-primary',
  success: '--success',
  successSoft: '--success-soft',
  warning: '--warning',
  warningSoft: '--warning-soft',
  danger: '--danger',
  onDanger: '--on-danger',
  dangerSoft: '--danger-soft',
  info: '--info',
  infoSoft: '--info-soft',
  focus: '--focus',
  shadow: '--shadow',
  navBg: '--nav-bg',
  navText: '--nav-text',
  navMute: '--nav-mute',
  navHover: '--nav-hover',
  navActiveBg: '--nav-active-bg',
  navActiveText: '--nav-active-text',
}

/** Publish the palette as CSS custom properties so plain CSS classes can use it too. */
export function applyCssVars(colors: DesignColors) {
  const root = document.documentElement
  ;(Object.keys(cssVarMap) as Array<keyof DesignColors>).forEach((key) => {
    root.style.setProperty(cssVarMap[key], colors[key])
  })
  root.style.setProperty('--font-display', fonts.display)
  root.style.setProperty('--font-body', fonts.body)
}