import React, { useEffect, useState } from 'react'
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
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
  ChevronDown,
  Layers,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useDesign } from '../theme/design'
import { api } from '../services/axiosInstance'
import { ConfirmDialog, StatusPill, getStatusMeta } from '../shared/ui'
import GlobalSearch from './GlobalSearch'

// Primary core tabs visible on the top bar
const primaryNav = [
  { text: 'Home', path: '/', icon: Home },
  { text: 'In-Cases', path: '/in', icon: Inbox },
  { text: 'Out-Cases', path: '/out', icon: Send },
  { text: 'Price List', path: '/prices', icon: FileText },
]

// Secondary operational tools in clean dropdown
const secondaryNav = [
  { text: 'Due Date', path: '/due', icon: Calendar },
  { text: 'Statement of Account', path: '/statement', icon: BarChart3 },
  { text: 'Pick-up Monitoring', path: '/pickup', icon: CheckSquare },
  { text: 'Dentists', path: '/external', icon: Database },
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
  const location = useLocation()
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { user, logout } = useAuth()
  const { c, fonts } = useDesign()
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [moreNavOpen, setMoreNavOpen] = useState(false)
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [confirmLogout, setConfirmLogout] = useState(false)

  // Real notifications from API
  useEffect(() => {
    let active = true
    api
      .get('/notifications?limit=6')
      .then((res) => {
        const data = res.data?.data
        if (active && Array.isArray(data)) setAlerts(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAlertsOpen(false)
        setMoreNavOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Close menus on navigation
  useEffect(() => {
    setMoreNavOpen(false)
    setAlertsOpen(false)
  }, [location.pathname])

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

  const isMoreActive = [...secondaryNav, ...adminNav].some((item) => location.pathname === item.path)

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

      {/* Modern Slim Executive Top Navigation */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          bgcolor: c.navBg,
          color: c.navText,
          borderBottom: `1px solid rgba(255, 255, 255, 0.08)`,
          padding: '0 24px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
        }}
      >
        {/* Brand & Core Navigation */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <Link
            to="/"
            style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}
          >
            <Box
              aria-hidden
              sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                bgcolor: c.primary,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.95rem',
                letterSpacing: '-0.02em',
              }}
            >
              HJM
            </Box>
            <Box sx={{ lineHeight: 1.2 }}>
              <Box sx={{ fontSize: '0.98rem', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.01em' }}>
                HJM Dental Lab
              </Box>
              <Box sx={{ fontSize: '0.72rem', color: c.navMute, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Case Management
              </Box>
            </Box>
          </Link>

          {/* Primary Navigation Tabs */}
          <Box
            component="nav"
            aria-label="Primary navigation"
            sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: '4px' }}
          >
            {primaryNav.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className="hjm-nav-tab"
                >
                  <Icon size={16} aria-hidden />
                  <span>{item.text}</span>
                </NavLink>
              )
            })}

            {/* "More" Dropdown Menu */}
            <Box sx={{ position: 'relative' }}>
              <button
                type="button"
                className={`hjm-nav-tab ${isMoreActive ? 'active' : ''}`}
                onClick={() => setMoreNavOpen((o) => !o)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                aria-expanded={moreNavOpen}
              >
                <Layers size={16} aria-hidden />
                <span>More</span>
                <ChevronDown size={14} style={{ transform: moreNavOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
              </button>

              {moreNavOpen && (
                <>
                  <Box
                    onClick={() => setMoreNavOpen(false)}
                    sx={{ position: 'fixed', inset: 0, zIndex: 60 }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      left: 0,
                      top: 'calc(100% + 8px)',
                      zIndex: 70,
                      width: 230,
                      bgcolor: c.surface,
                      color: c.text,
                      borderRadius: '8px',
                      border: `1px solid ${c.border}`,
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                      padding: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    {[...secondaryNav, ...(user?.role === 'admin' ? adminNav : [])].map((item) => {
                      const Icon = item.icon
                      const active = location.pathname === item.path
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '8px 12px',
                            borderRadius: '6px',
                            fontSize: '0.88rem',
                            fontWeight: active ? 600 : 500,
                            color: active ? c.primary : c.text,
                            backgroundColor: active ? c.primarySoft : 'transparent',
                            textDecoration: 'none',
                          }}
                        >
                          <Icon size={16} style={{ color: active ? c.primary : c.textMute }} />
                          <span>{item.text}</span>
                        </NavLink>
                      )
                    })}
                  </Box>
                </>
              )}
            </Box>
          </Box>
        </Box>

        {/* Global Search Bar */}
        <Box sx={{ flex: 1, maxWidth: 360, display: { xs: 'none', sm: 'block' } }}>
          <GlobalSearch
            darkMode={darkMode}
            borderColor="rgba(255, 255, 255, 0.12)"
            textColor="#FFFFFF"
            mutedColor={c.navMute}
            panelColor={c.surface}
          />
        </Box>

        {/* User & Utilities Strip */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Text Size Scale */}
          <Box
            role="group"
            aria-label="Text size"
            sx={{ display: 'flex', gap: '2px', bgcolor: 'rgba(255, 255, 255, 0.06)', borderRadius: '6px', padding: '2px' }}
          >
            {textSizes.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setUiScale(s.value)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: 'none',
                  background: uiScale === s.value ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
                  color: uiScale === s.value ? '#FFFFFF' : c.navMute,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
                aria-label={s.aria}
              >
                {s.label}
              </button>
            ))}
          </Box>

          {/* Theme Toggle */}
          <button
            type="button"
            className="hjm-chrome-btn"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle color theme"
            style={{ padding: '6px 10px' }}
          >
            {darkMode ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {/* Alerts Bell */}
          <Box sx={{ position: 'relative' }}>
            <button
              type="button"
              className="hjm-chrome-btn"
              onClick={() => setAlertsOpen((o) => !o)}
              aria-label="Notifications"
              style={{ position: 'relative', padding: '6px 10px' }}
            >
              <Bell size={15} />
              {alerts.length > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    backgroundColor: '#F59E0B',
                    color: '#000',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {alerts.length}
                </span>
              )}
            </button>

            {alertsOpen && (
              <>
                <Box
                  onClick={() => setAlertsOpen(false)}
                  sx={{ position: 'fixed', inset: 0, zIndex: 60 }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 8px)',
                    zIndex: 70,
                    width: 320,
                    bgcolor: c.surface,
                    color: c.text,
                    border: `1px solid ${c.border}`,
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      padding: '12px 16px',
                      borderBottom: `1px solid ${c.border}`,
                      fontSize: '0.9rem',
                      fontWeight: 700,
                    }}
                  >
                    Laboratory Alerts ({alerts.length})
                  </Box>
                  <Box sx={{ maxHeight: 260, overflowY: 'auto', padding: '8px' }}>
                    {alerts.map((a) => (
                      <Box
                        key={a.id}
                        sx={{
                          padding: '8px 10px',
                          borderRadius: '6px',
                          fontSize: '0.84rem',
                          display: 'flex',
                          alignItems: 'start',
                          gap: '8px',
                          '&:hover': { bgcolor: c.surfaceAlt },
                        }}
                      >
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: c.primary, marginTop: '6px' }} />
                        <Box sx={{ flex: 1 }}>{a.message}</Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </>
            )}
          </Box>

          {/* User Profile Badge */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              paddingLeft: '6px',
              borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <Box
              sx={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                bgcolor: '#0D9488',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {initials}
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, lineHeight: 1.15 }}>
              <Box sx={{ fontSize: '0.85rem', fontWeight: 600, color: '#FFFFFF' }}>{displayName}</Box>
              <Box sx={{ fontSize: '0.72rem', color: c.navMute, textTransform: 'capitalize' }}>{roleLabel}</Box>
            </Box>
            <button
              type="button"
              className="hjm-chrome-btn"
              onClick={() => setConfirmLogout(true)}
              title="Sign out"
              style={{ padding: '6px 8px', marginLeft: '4px' }}
            >
              <LogOut size={14} />
            </button>
          </Box>
        </Box>
      </Box>

      {/* Main Content Viewport */}
      <Box
        component="main"
        id="main-content"
        tabIndex={-1}
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: 1360,
          margin: '0 auto',
          padding: { xs: '18px 16px 36px', md: '28px 28px 48px' },
          zoom: 'var(--ui-scale, 1)',
          outline: 'none',
        }}
      >
        <Outlet />
      </Box>

      {/* Sign Out Confirmation */}
      <ConfirmDialog
        open={confirmLogout}
        title="Sign Out of HJM Dental Lab"
        message="Are you sure you want to end your current active session?"
        confirmLabel="Sign out"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </Box>
  )
}
