import React, { useEffect, useState } from 'react'
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import {
  Home,
  Inbox,
  Send,
  FileText,
  Calendar,
  BarChart3,
  CheckSquare,
  Database,
  Settings,
  Info,
  UserPlus,
  LogOut,
  Sun,
  Moon,
  Bell,
  CheckCircle2,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useDesign } from '../theme/design'
import { api } from '../services/axiosInstance'
import { ConfirmDialog, StatusPill, getStatusMeta } from '../shared/ui'
import GlobalSearch from './GlobalSearch'

const mainNav = [
  { text: 'Home', path: '/', icon: Home },
  { text: 'In-Cases', path: '/in', icon: Inbox },
  { text: 'Out-Cases', path: '/out', icon: Send },
  { text: 'Price List', path: '/prices', icon: FileText },
  { text: 'Due Date', path: '/due', icon: Calendar },
  { text: 'Statement of Account', path: '/statement', icon: BarChart3 },
  { text: 'Pick-up Monitoring', path: '/pickup', icon: CheckSquare },
  { text: 'Dentists', path: '/external', icon: Database },
]

const secondaryNav = [
  { text: 'Settings', path: '/settings', icon: Settings },
  { text: 'About Us', path: '/about', icon: Info },
]

const adminNav = [{ text: 'Invite Users', path: '/admin/invite', icon: UserPlus }]

const textSizes = [
  { label: 'A', value: 100, aria: 'Normal text size' },
  { label: 'A+', value: 115, aria: 'Large text size' },
  { label: 'A++', value: 130, aria: 'Extra large text size' },
]

interface AlertItem {
  id: number | string
  message: string
  status?: string
}

export default function Layout() {
  const navigate = useNavigate()
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { user, logout } = useAuth()
  const { c, fonts } = useDesign()
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [confirmLogout, setConfirmLogout] = useState(false)

  // Real notifications from the API (no more hard-coded placeholder alerts)
  useEffect(() => {
    let active = true
    api
      .get('/notifications?limit=6')
      .then((res) => {
        const data = res.data?.data
        if (active && Array.isArray(data)) setAlerts(data)
      })
      .catch(() => {
        /* alerts are optional; stay silent if the endpoint is unavailable */
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAlertsOpen(false)
      const target = e.target as HTMLElement | null
      const typing = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      if (e.key === '/' && !typing) {
        e.preventDefault()
        ;(document.querySelector('.topbar-search') as HTMLInputElement | null)?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const u = user as any
  const displayName =
    u?.name ||
    u?.fullName ||
    (u?.firstName && u?.lastName ? `${u.firstName} ${u.lastName}` : '') ||
    u?.username ||
    (u?.email ? u.email.split('@')[0] : 'Administrator')

  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((w: string) => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'AD'

  const roleLabel = u?.role === 'admin' ? 'Administrator' : u?.role ? String(u.role) : 'Staff'

  const handleLogout = () => {
    setConfirmLogout(false)
    logout()
    navigate('/login')
  }

  const renderTab = (item: { text: string; path: string; icon: React.ElementType }) => {
    const Icon = item.icon
    return (
      <NavLink key={item.path} to={item.path} end={item.path === '/'} className="hjm-nav-tab">
        <Icon size={20} aria-hidden />
        <span>{item.text}</span>
      </NavLink>
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: c.bg,
        color: c.text,
      }}
    >
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {/* ---------- Brand + tools ---------- */}
      <Box
        component="header"
        sx={{
          bgcolor: c.navBg,
          color: c.navText,
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px 20px',
          padding: '14px 28px 10px',
        }}
      >
        <Link
          to="/"
          style={{ display: 'flex', alignItems: 'center', gap: '14px', textDecoration: 'none' }}
        >
          <Box
            aria-hidden
            sx={{
              width: 52,
              height: 52,
              borderRadius: '16px',
              bgcolor: c.navActiveBg,
              color: c.navActiveText,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: fonts.display,
              fontWeight: 800,
              fontSize: '1.3rem',
              letterSpacing: '-0.02em',
            }}
          >
            HJM
          </Box>
          <Box sx={{ lineHeight: 1.15 }}>
            <Box sx={{ fontFamily: fonts.display, fontSize: '1.3rem', fontWeight: 700, color: c.navText }}>
              HJM Dental Laboratory
            </Box>
            <Box sx={{ fontSize: '0.82rem', fontWeight: 600, color: c.navMute }}>
              Case Management System
            </Box>
          </Box>
        </Link>

        <Box sx={{ flex: '1 1 300px', minWidth: 260, maxWidth: 520 }}>
          <GlobalSearch
            darkMode={darkMode}
            borderColor={c.border}
            textColor={c.text}
            mutedColor={c.textMute}
            panelColor={c.surface}
          />
        </Box>

        <Box
          sx={{
            marginLeft: 'auto',
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <Box role="group" aria-label="Text size" sx={{ display: 'flex', gap: '4px' }}>
            {textSizes.map((s) => (
              <button
                key={s.value}
                type="button"
                className="hjm-chrome-btn"
                aria-label={s.aria}
                aria-pressed={uiScale === s.value}
                onClick={() => setUiScale(s.value)}
                style={{ padding: '0 12px', fontSize: s.value === 100 ? '0.9rem' : s.value === 115 ? '1.02rem' : '1.15rem' }}
              >
                {s.label}
              </button>
            ))}
          </Box>

          <button
            type="button"
            className="hjm-chrome-btn"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
            <span>{darkMode ? 'Light' : 'Dark'}</span>
          </button>

          <Box sx={{ position: 'relative' }}>
            <button
              type="button"
              className="hjm-chrome-btn"
              aria-expanded={alertsOpen}
              aria-haspopup="true"
              onClick={() => setAlertsOpen((o) => !o)}
            >
              <Bell size={18} aria-hidden />
              <span>Alerts</span>
              {alerts.length > 0 && (
                <Box
                  component="span"
                  sx={{
                    minWidth: 24,
                    height: 24,
                    padding: '0 6px',
                    borderRadius: '12px',
                    bgcolor: '#FFB454',
                    color: '#2A1700',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {alerts.length}
                </Box>
              )}
            </button>

            {alertsOpen && (
              <>
                <Box
                  onClick={() => setAlertsOpen(false)}
                  sx={{ position: 'fixed', inset: 0, zIndex: 90 }}
                />
                <Box
                  role="region"
                  aria-label="Recent alerts"
                  sx={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 10px)',
                    zIndex: 100,
                    width: 380,
                    maxWidth: '88vw',
                    bgcolor: c.surface,
                    color: c.text,
                    border: `1px solid ${c.border}`,
                    borderRadius: '18px',
                    boxShadow: '0 18px 48px rgba(0,0,0,0.28)',
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      padding: '16px 20px',
                      borderBottom: `1px solid ${c.border}`,
                      fontFamily: fonts.display,
                      fontSize: '1.2rem',
                      fontWeight: 700,
                    }}
                  >
                    Recent alerts
                  </Box>
                  {alerts.length === 0 ? (
                    <Box sx={{ padding: '28px 20px', textAlign: 'center', color: c.textSoft }}>
                      <CheckCircle2 size={30} color={c.success} aria-hidden />
                      <Box sx={{ marginTop: '8px', fontWeight: 700 }}>You are all caught up.</Box>
                      <Box sx={{ fontSize: '0.9rem' }}>There is nothing that needs your attention.</Box>
                    </Box>
                  ) : (
                    <Box sx={{ maxHeight: 360, overflowY: 'auto' }}>
                      {alerts.map((a) => {
                        const meta = getStatusMeta(a.status)
                        return (
                          <Box
                            key={a.id}
                            sx={{
                              padding: '14px 20px',
                              borderBottom: `1px solid ${c.border}`,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '8px',
                              alignItems: 'flex-start',
                            }}
                          >
                            <Box sx={{ fontSize: '1rem', fontWeight: 600, lineHeight: 1.35 }}>
                              {a.message}
                            </Box>
                            <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                          </Box>
                        )
                      })}
                    </Box>
                  )}
                </Box>
              </>
            )}
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '4px 14px 4px 4px',
              borderRadius: '999px',
              border: '2px solid rgba(255,255,255,0.28)',
            }}
          >
            <Box
              aria-hidden
              sx={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                bgcolor: '#FFB454',
                color: '#2A1700',
                fontWeight: 800,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {initials}
            </Box>
            <Box sx={{ lineHeight: 1.15 }}>
              <Box sx={{ fontSize: '0.95rem', fontWeight: 700, color: c.navText }}>{displayName}</Box>
              <Box sx={{ fontSize: '0.75rem', color: c.navMute, textTransform: 'capitalize' }}>
                {roleLabel}
              </Box>
            </Box>
          </Box>

          <button type="button" className="hjm-chrome-btn" onClick={() => setConfirmLogout(true)}>
            <LogOut size={18} aria-hidden />
            <span>Sign out</span>
          </button>
        </Box>
      </Box>

      {/* ---------- Primary navigation (sticky) ---------- */}
      <Box
        component="nav"
        aria-label="Main navigation"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          bgcolor: c.navBg,
          padding: '4px 28px 14px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '6px',
          borderBottom: `4px solid ${c.primary}`,
        }}
      >
        {mainNav.map(renderTab)}
        <Box sx={{ flex: 1 }} />
        {secondaryNav.map(renderTab)}
        {user?.role === 'admin' && adminNav.map(renderTab)}
      </Box>

      {/* ---------- Page ---------- */}
      <Box
        component="main"
        id="main-content"
        tabIndex={-1}
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: 1480,
          margin: '0 auto',
          padding: { xs: '20px 16px 40px', md: '32px 28px 56px' },
          zoom: 'var(--ui-scale, 1)',
          outline: 'none',
        }}
      >
        <Outlet />
      </Box>

      <Box
        component="footer"
        sx={{
          padding: '18px 28px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: c.textMute,
          borderTop: `1px solid ${c.border}`,
        }}
      >
        © HJM Dental Laboratory · Case Management System v1.0
      </Box>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out now?"
        message="You will need to enter your email and password to get back in. Any unsaved changes will be lost."
        confirmLabel="Yes, sign out"
        cancelLabel="No, stay signed in"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </Box>
  )
}
