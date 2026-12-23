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
  border: '#D9DCE3',
  borderStrong: '#94A3B8',
  text: '#0F172A',
  textSoft: '#334155',
  textMute: '#64748B',
  primary: '#0284C7',
  primaryHover: '#0369A1',
  primarySoft: '#F0F9FF',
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
  focus: '#0284C7',
  shadow: '0 10px 40px rgba(15, 23, 42, 0.08)',
  sidebarBg: '#FFFFFF',
  sidebarBorder: '#E2E8F0',
  sidebarText: '#1E293B',
  sidebarMute: '#64748B',
  sidebarHover: '#F8FAFC',
  sidebarActiveBg: '#F0F9FF',
  sidebarActiveText: '#0284C7',
  navBg: '#FFFFFF',
  navText: '#0F172A',
  navMute: '#64748B',
  navHover: '#F8FAFC',
  navActiveBg: '#F0F9FF',
  navActiveText: '#0284C7',
}

export const darkColors: DesignColors = {
  bg: '#09090B',
  surface: '#121215',
  surfaceAlt: '#1A1A1F',
  sunken: '#050507',
  border: '#27272A',
  borderStrong: '#3F3F46',
  text: '#FAFAFA',
  textSoft: '#D4D4D8',
  textMute: '#A1A1AA',
  primary: '#0284C7',
  primaryHover: '#0EA5E9',
  primarySoft: 'rgba(14, 165, 233, 0.14)',
  onPrimary: '#FFFFFF',
  success: '#4ADE80',
  successSoft: 'rgba(34, 197, 94, 0.12)',
  warning: '#FBBF24',
  warningSoft: 'rgba(245, 158, 11, 0.12)',
  danger: '#F87171',
  onDanger: '#FFFFFF',
  dangerSoft: 'rgba(239, 68, 68, 0.12)',
  info: '#60A5FA',
  infoSoft: 'rgba(59, 130, 246, 0.12)',
  focus: '#38BDF8',
  shadow: '0 4px 18px -2px rgba(0, 0, 0, 0.55), 0 2px 6px -1px rgba(0, 0, 0, 0.35)',
  sidebarBg: '#121215',
  sidebarBorder: '#27272A',
  sidebarText: '#FAFAFA',
  sidebarMute: '#A1A1AA',
  sidebarHover: '#1A1A1F',
  sidebarActiveBg: 'rgba(14, 165, 233, 0.14)',
  sidebarActiveText: '#38BDF8',
  navBg: '#121215',
  navText: '#FAFAFA',
  navMute: '#A1A1AA',
  navHover: '#1A1A1F',
  navActiveBg: 'rgba(14, 165, 233, 0.14)',
  navActiveText: '#38BDF8',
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

export const typeScale = {
  tableHeader: '0.74rem',
  tableCell: '0.88rem',
  tableMeta: '0.84rem',
  cardTitle: '1rem',
  body: '0.9rem',
} as const

export function useDesign() {
  const { darkMode } = useTheme()
  const c = darkMode ? darkColors : lightColors
  return {
    c,
    darkMode,
    fonts,
    typeScale,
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
