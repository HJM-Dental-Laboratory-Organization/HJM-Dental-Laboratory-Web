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
  Menu,
  X,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useDesign } from '../theme/design'
import { api } from '../services/axiosInstance'
import { ConfirmDialog } from '../shared/ui'
import GlobalSearch from './GlobalSearch'

interface NavItem {
  text: string
  path: string
  icon: React.ElementType
}

const mainNav: NavItem[] = [
  { text: 'Home', path: '/', icon: Home },
  { text: 'In-Cases', path: '/in', icon: Inbox },
  { text: 'Out-Cases', path: '/out', icon: Send },
  { text: 'Price List', path: '/prices', icon: FileText },
  { text: 'Due Date', path: '/due', icon: Calendar },
  { text: 'Statement of Account', path: '/statement', icon: BarChart3 },
  { text: 'Pick-up Monitoring', path: '/pickup', icon: CheckSquare },
  { text: 'Dentists', path: '/external', icon: Database },
]

const systemNav: NavItem[] = [
  { text: 'Settings', path: '/settings', icon: Settings },
  { text: 'About Us', path: '/about', icon: Info },
]

const adminNav: NavItem[] = [
  { text: 'Invite Users', path: '/admin/invite', icon: UserPlus },
]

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
  const { c } = useDesign()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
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
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Close mobile menu on navigate
  useEffect(() => {
    setMobileMenuOpen(false)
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

  const renderNavList = (items: NavItem[]) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {items.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className="hjm-sidebar-link"
          >
            <Icon size={18} aria-hidden />
            <span>{item.text}</span>
          </NavLink>
        )
      })}
    </div>
  )

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        bgcolor: c.bg,
        color: c.text,
      }}
    >
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {/* Backdrop for mobile navigation */}
      {mobileMenuOpen && (
        <Box
          onClick={() => setMobileMenuOpen(false)}
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            bgcolor: 'rgba(0,0,0,0.4)',
            display: { md: 'none' },
          }}
        />
      )}

      {/* ====================================================================
          LEFT SIDEBAR (Fitts's Law, Jakob's Law, Miller's Law)
          ==================================================================== */}
      <Box
        component="aside"
        sx={{
          width: 250,
          bgcolor: c.sidebarBg,
          borderRight: `1px solid ${c.sidebarBorder}`,
          display: { xs: mobileMenuOpen ? 'flex' : 'none', md: 'flex' },
          flexDirection: 'column',
          position: { xs: 'fixed', md: 'sticky' },
          top: 0,
          left: 0,
          height: '100dvh',
          zIndex: 100,
          overflowY: 'auto',
          boxShadow: { xs: '4px 0 24px rgba(0,0,0,0.15)', md: 'none' },
        }}
      >
        {/* Brand Banner */}
        <Box
          sx={{
            padding: '20px 18px 16px',
            borderBottom: `1px solid ${c.sidebarBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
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
              <Box sx={{ fontSize: '0.98rem', fontWeight: 700, color: c.text, letterSpacing: '-0.01em' }}>
                HJM Dental Lab
              </Box>
              <Box sx={{ fontSize: '0.72rem', color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Management System
              </Box>
            </Box>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            style={{
              display: 'inline-flex',
              padding: '4px',
              border: 'none',
              background: 'transparent',
              color: c.textMute,
              cursor: 'pointer',
            }}
            className="md:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </Box>

        {/* Navigation Sections */}
        <Box sx={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
          <div className="hjm-sidebar-section-title">Main</div>
          {renderNavList(mainNav)}

          <div className="hjm-sidebar-section-title">System</div>
          {renderNavList(systemNav)}

          {user?.role === 'admin' && (
            <>
              <div className="hjm-sidebar-section-title">Admin</div>
              {renderNavList(adminNav)}
            </>
          )}
        </Box>

        {/* User Profile & Sign Out Footer */}
        <Box
          sx={{
            padding: '14px 16px',
            borderTop: `1px solid ${c.sidebarBorder}`,
            bgcolor: c.surfaceAlt,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                bgcolor: c.primary,
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {initials}
            </Box>
            <Box sx={{ minWidth: 0, lineHeight: 1.2 }}>
              <Box
                sx={{
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  color: c.text,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {displayName}
              </Box>
              <Box sx={{ fontSize: '0.72rem', color: c.textMute, textTransform: 'capitalize' }}>
                {roleLabel}
              </Box>
            </Box>
          </Box>

          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            style={{
              padding: '6px',
              borderRadius: '6px',
              border: `1px solid ${c.border}`,
              backgroundColor: c.surface,
              color: c.textSoft,
              cursor: 'pointer',
              display: 'inline-flex',
            }}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </Box>
      </Box>

      {/* ====================================================================
          MAIN CONTENT AREA (Top Bar + Responsive Viewport)
          ==================================================================== */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top App Bar */}
        <Box
          component="header"
          sx={{
            height: 56,
            bgcolor: c.surface,
            borderBottom: `1px solid ${c.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            position: 'sticky',
            top: 0,
            zIndex: 40,
            gap: '16px',
          }}
        >
          {/* Mobile Menu Trigger & Search */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, maxWidth: 440 }}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              style={{
                display: 'inline-flex',
                padding: '6px',
                border: `1px solid ${c.border}`,
                borderRadius: '6px',
                background: 'transparent',
                color: c.text,
                cursor: 'pointer',
              }}
              className="md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <Box sx={{ flex: 1 }}>
              <GlobalSearch
                darkMode={darkMode}
                borderColor={c.border}
                textColor={c.text}
                mutedColor={c.textMute}
                panelColor={c.surface}
              />
            </Box>
          </Box>

          {/* Right Tools (Accessibility, Theme, Alerts) */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Text Scale Buttons */}
            <Box
              role="group"
              aria-label="Text size"
              sx={{
                display: 'flex',
                gap: '2px',
                bgcolor: c.surfaceAlt,
                borderRadius: '6px',
                padding: '2px',
                border: `1px solid ${c.border}`,
              }}
            >
              {textSizes.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setUiScale(s.value)}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '4px',
                    border: 'none',
                    background: uiScale === s.value ? c.surface : 'transparent',
                    color: uiScale === s.value ? c.primary : c.textMute,
                    boxShadow: uiScale === s.value ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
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

            {/* Dark / Light Toggle */}
            <button
              type="button"
              className="hjm-chrome-btn"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle color mode"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* Notifications Bell */}
            <Box sx={{ position: 'relative' }}>
              <button
                type="button"
                className="hjm-chrome-btn"
                onClick={() => setAlertsOpen((o) => !o)}
                aria-label="Notifications"
                style={{ position: 'relative' }}
              >
                <Bell size={15} />
                {alerts.length > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -3,
                      right: -3,
                      width: 15,
                      height: 15,
                      borderRadius: '50%',
                      backgroundColor: c.warning,
                      color: '#FFFFFF',
                      fontSize: '0.62rem',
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
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        padding: '12px 16px',
                        borderBottom: `1px solid ${c.border}`,
                        fontSize: '0.88rem',
                        fontWeight: 700,
                      }}
                    >
                      Laboratory Alerts ({alerts.length})
                    </Box>
                    <Box sx={{ maxHeight: 260, overflowY: 'auto', padding: '6px' }}>
                      {alerts.map((a) => (
                        <Box
                          key={a.id}
                          sx={{
                            padding: '8px 10px',
                            borderRadius: '6px',
                            fontSize: '0.82rem',
                            display: 'flex',
                            alignItems: 'start',
                            gap: '8px',
                            '&:hover': { bgcolor: c.surfaceAlt },
                          }}
                        >
                          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: c.primary, marginTop: '5px' }} />
                          <Box sx={{ flex: 1 }}>{a.message}</Box>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </>
              )}
            </Box>
          </Box>
        </Box>

        {/* Viewport Content */}
        <Box
          component="main"
          id="main-content"
          tabIndex={-1}
          sx={{
            flex: 1,
            width: '100%',
            maxWidth: 1400,
            margin: '0 auto',
            padding: { xs: '20px 16px', md: '28px 32px' },
            zoom: 'var(--ui-scale, 1)',
            outline: 'none',
          }}
        >
          <Outlet />
        </Box>
      </Box>

      {/* Sign Out Confirmation */}
      <ConfirmDialog
        open={confirmLogout}
        title="Sign Out of HJM Dental Lab"
        message="Are you sure you want to end your current session?"
        confirmLabel="Sign out"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </Box>
  )
}
