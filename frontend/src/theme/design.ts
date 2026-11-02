import { useTheme } from '../context/ThemeContext'

/**
 * Enterprise Medical SaaS Design System.
 * Strict adherence to UI Principles:
 * 1. 60-30-10 Color Rule (60% Neutral Canvas, 30% Structural Surface/Borders, 10% Purposeful Accent).
 * 2. WCAG AAA / AA Contrast ratios across all text and interactive elements.
 * 3. 8-Point Modular Grid alignment.
 * 4. Fitts's Law & Jakob's Law (SaaS Left Sidebar + Top Navbar standard architecture).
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
  sidebarBg: string
  sidebarBorder: string
  sidebarText: string
  sidebarMute: string
  sidebarHover: string
  sidebarActiveBg: string
  sidebarActiveText: string
  // Kept for backward compatibility
  navBg: string
  navText: string
  navMute: string
  navHover: string
  navActiveBg: string
  navActiveText: string
}

export const lightColors: DesignColors = {
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  sunken: '#E2E8F0',
  border: '#CBD5E1',
  borderStrong: '#94A3B8',
  text: '#0F172A',
  textSoft: '#334155',
  textMute: '#64748B',
  primary: '#0D9488',
  primaryHover: '#0F766E',
  primarySoft: '#F0FDFA',
  onPrimary: '#FFFFFF',
  success: '#16A34A',
  successSoft: '#F0FDF4',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  danger: '#DC2626',
  onDanger: '#FFFFFF',
  dangerSoft: '#FEF2F2',
  info: '#2563EB',
  infoSoft: '#EFF6FF',
  focus: '#0D9488',
  shadow: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 4px 14px -2px rgba(15, 23, 42, 0.08)',
  sidebarBg: '#FFFFFF',
  sidebarBorder: '#CBD5E1',
  sidebarText: '#1E293B',
  sidebarMute: '#64748B',
  sidebarHover: '#F8FAFC',
  sidebarActiveBg: '#F0FDFA',
  sidebarActiveText: '#0D9488',
  navBg: '#FFFFFF',
  navText: '#0F172A',
  navMute: '#64748B',
  navHover: '#F8FAFC',
  navActiveBg: '#F0FDFA',
  navActiveText: '#0D9488',
}

export const darkColors: DesignColors = {
  bg: '#0B0F19',
  surface: '#111827',
  surfaceAlt: '#1F2937',
  sunken: '#070A10',
  border: '#283344',
  borderStrong: '#3E4C60',
  text: '#F9FAFB',
  textSoft: '#D1D5DB',
  textMute: '#9CA3AF',
  primary: '#2DD4BF',
  primaryHover: '#14B8A6',
  primarySoft: '#042F2E',
  onPrimary: '#042F2E',
  success: '#4ADE80',
  successSoft: '#052E16',
  warning: '#FBBF24',
  warningSoft: '#451A03',
  danger: '#F87171',
  onDanger: '#450A0A',
  dangerSoft: '#450A0A',
  info: '#60A5FA',
  infoSoft: '#172554',
  focus: '#2DD4BF',
  shadow: '0 4px 18px -2px rgba(0, 0, 0, 0.5), 0 2px 6px -1px rgba(0, 0, 0, 0.3)',
  sidebarBg: '#111827',
  sidebarBorder: '#283344',
  sidebarText: '#F9FAFB',
  sidebarMute: '#9CA3AF',
  sidebarHover: '#1F2937',
  sidebarActiveBg: '#042F2E',
  sidebarActiveText: '#2DD4BF',
  navBg: '#111827',
  navText: '#F9FAFB',
  navMute: '#9CA3AF',
  navHover: '#1F2937',
  navActiveBg: '#042F2E',
  navActiveText: '#2DD4BF',
}

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export const fonts = {
  display: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  body: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
}

export function toneColors(c: DesignColors, tone: Tone = 'neutral'): { bg: string; fg: string; border: string } {
  switch (tone) {
    case 'primary':
      return { bg: c.primarySoft, fg: c.primary, border: c.primary }
    case 'success':
      return { bg: c.successSoft, fg: c.success, border: c.success }
    case 'warning':
      return { bg: c.warningSoft, fg: c.warning, border: c.warning }
    case 'danger':
      return { bg: c.dangerSoft, fg: c.danger, border: c.danger }
    case 'info':
      return { bg: c.infoSoft, fg: c.info, border: c.info }
    case 'neutral':
    default:
      return { bg: c.surfaceAlt, fg: c.textSoft, border: c.border }
  }
}

export function useDesign() {
  const { darkMode } = useTheme()
  const c = darkMode ? darkColors : lightColors
  return {
    c,
    darkMode,
    fonts,
  }
}

export function applyCssVars(c: DesignColors) {
  const root = document.documentElement
  root.style.setProperty('--c-bg', c.bg)
  root.style.setProperty('--c-surface', c.surface)
  root.style.setProperty('--c-surface-alt', c.surfaceAlt)
  root.style.setProperty('--c-border', c.border)
  root.style.setProperty('--c-border-strong', c.borderStrong)
  root.style.setProperty('--c-text', c.text)
  root.style.setProperty('--c-text-soft', c.textSoft)
  root.style.setProperty('--c-text-mute', c.textMute)
  root.style.setProperty('--c-primary', c.primary)
  root.style.setProperty('--c-primary-hover', c.primaryHover)
  root.style.setProperty('--c-primary-soft', c.primarySoft)
  root.style.setProperty('--c-on-primary', c.onPrimary)
  root.style.setProperty('--c-success', c.success)
  root.style.setProperty('--c-warning', c.warning)
  root.style.setProperty('--c-danger', c.danger)
  root.style.setProperty('--c-focus', c.focus)
  root.style.setProperty('--c-shadow', c.shadow)
  root.style.setProperty('--c-sidebar-bg', c.sidebarBg)
  root.style.setProperty('--c-sidebar-border', c.sidebarBorder)
  root.style.setProperty('--c-sidebar-text', c.sidebarText)
  root.style.setProperty('--c-sidebar-mute', c.sidebarMute)
  root.style.setProperty('--c-sidebar-hover', c.sidebarHover)
  root.style.setProperty('--c-sidebar-active-bg', c.sidebarActiveBg)
  root.style.setProperty('--c-sidebar-active-text', c.sidebarActiveText)
}
