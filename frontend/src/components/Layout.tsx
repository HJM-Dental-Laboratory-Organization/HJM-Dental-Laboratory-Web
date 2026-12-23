import React, { useEffect, useState } from 'react'
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { Box } from '@mui/material'
import {
  Home,
  Inbox,
  Calendar,
  BarChart3,
  Database,
  Settings as SettingsIcon,
  Info,
  LogOut,
  Sun,
  Moon,
  Truck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useDesign } from '../theme/design'
import { ConfirmDialog } from '../shared/ui'
import GlobalSearch from './GlobalSearch'
import { NotificationCenter } from '../features/layout/NotificationCenter'
import { clientService, jobOrderService } from '../services'

interface NavItem {
  text: string
  path: string
  icon: React.ElementType
}

const mainNav: NavItem[] = [
  { text: 'Home', path: '/admin', icon: Home },
  { text: 'In-Cases', path: '/admin/in', icon: Inbox },
  { text: 'Dispatch & Logistics', path: '/admin/out', icon: Truck },
  { text: 'Due Date', path: '/admin/due', icon: Calendar },
  { text: 'Statement of Account', path: '/admin/statement', icon: BarChart3 },
  { text: 'Clinics & Rates', path: '/admin/external', icon: Database },
]

const systemNav: NavItem[] = [
  { text: 'About Us', path: '/admin/about', icon: Info },
]

const textSizes = [
  { label: 'A', value: 100, aria: 'Normal text size' },
  { label: 'A+', value: 115, aria: 'Large text size' },
  { label: 'A++', value: 130, aria: 'Extra large text size' },
]

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { user, logout } = useAuth()
  const { c, fonts } = useDesign()
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    setSettingsOpen(false)
  }, [location.pathname])

  // Prefetch admin route chunks & core data in background after shell mounts
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void Promise.all([
        import('./DashboardIn'),
        import('./DashboardNewCase'),
        import('./DashboardOut'),
        import('./DashboardDue'),
        import('./StatementOfAccount'),
        import('./ExternalData'),
        import('./Settings'),
        import('./About'),
        import('./AdminRegister'),
        jobOrderService.getAll(),
        clientService.getAll(),
      ]).catch(() => {})
    }, 350)
    return () => window.clearTimeout(timer)
  }, [])
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('hjm_sidebar_collapsed') === 'true'
  })

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      localStorage.setItem('hjm_sidebar_collapsed', String(next))
      return next
    })
  }

  const adminUserId = (user as any)?.userID || (user as any)?.id

  // Role guard: keep client/dentist in /portal and sysadmin in /system
  useEffect(() => {
    const role = String(user?.role || '').toLowerCase()
    if (role === 'client' || role === 'dentist') {
      navigate('/portal', { replace: true })
    } else if (role === 'sysadmin') {
      navigate('/system', { replace: true })
    }
  }, [user?.role, navigate])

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {items.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin' || item.path === '/'}
            className={({ isActive }) =>
              `hjm-sidebar-pill-link ${isActive ? 'active' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`
            }
            title={sidebarCollapsed ? item.text : undefined}
          >
            <Icon size={sidebarCollapsed ? 22 : 19} aria-hidden />
            {!sidebarCollapsed && <span>{item.text}</span>}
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

      {/* ====================================================================
          LEFT SIDEBAR (Card Pill Inspired Design)
          ==================================================================== */}
      <Box
        component="aside"
        sx={{
          width: sidebarCollapsed ? 80 : 252,
          minWidth: sidebarCollapsed ? 80 : 252,
          margin: '14px 0 14px 14px',
          height: 'calc(100dvh - 28px)',
          position: 'sticky',
          top: '14px',
          bgcolor: c.sidebarBg,
          border: `1px solid ${c.border}`,
          borderRadius: '32px',
          boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 50,
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Brand Banner / Crest Emblem */}
        <Box
          sx={{
            position: 'relative',
            padding: sidebarCollapsed ? '20px 8px 16px' : '22px 16px 18px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            borderBottom: `1px solid ${c.border}`,
            flexShrink: 0,
          }}
        >
          {/* Floating Toggle Pill Button (Overlapping boundary, centered exactly on divider line) */}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              position: 'absolute',
              bottom: '-15px',
              right: '-15px',
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              backgroundColor: c.surface,
              border: `1px solid ${c.border}`,
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 60,
              padding: 0,
              transition: 'transform 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <div
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                backgroundColor: c.primary,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {sidebarCollapsed ? (
                <ChevronRight size={13} strokeWidth={2.5} />
              ) : (
                <ChevronLeft size={13} strokeWidth={2.5} />
              )}
            </div>
          </button>

          <Link to="/admin" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Circular Emblem Crest */}
            <Box
              sx={{
                width: sidebarCollapsed ? 48 : 112,
                height: sidebarCollapsed ? 44 : 74,
                borderRadius: '14px',
                bgcolor: '#FFFFFF',
                p: sidebarCollapsed ? '4px' : '6px 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.25s ease',
                flexShrink: 0,
              }}
            >
              <img
                src="/hjm-logo.png"
                alt="HJM Dental Laboratory Logo"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </Box>

            {/* Titles below seal */}
            {!sidebarCollapsed && (
              <Box sx={{ mt: '10px', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: '100%', textAlign: 'center' }}>
                <Box sx={{ fontSize: '0.96rem', fontWeight: 800, color: c.text, fontFamily: fonts.display, letterSpacing: '-0.01em', lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  HJM Dental Laboratory
                </Box>
                <Box sx={{ fontSize: '0.73rem', color: c.textMute, fontWeight: 500, mt: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Management Information System
                </Box>
              </Box>
            )}
          </Link>
        </Box>

        {/* Navigation Sections */}
        <Box
          sx={{
            flex: 1,
            padding: sidebarCollapsed ? '16px 8px' : '14px 12px',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none', width: 0, height: 0 },
            msOverflowStyle: 'none',
          }}
        >
          {!sidebarCollapsed && <div className="hjm-sidebar-section-title">Main</div>}
          {renderNavList(mainNav)}

          {!sidebarCollapsed ? (
            <div className="hjm-sidebar-section-title" style={{ marginTop: '8px' }}>System</div>
          ) : (
            <Box sx={{ width: '28px', height: '1px', bgcolor: c.border, my: '10px', mx: 'auto' }} />
          )}
          {renderNavList(systemNav)}
        </Box>

        {/* User Profile & Sign Out Footer */}
        <Box
          sx={{
            padding: sidebarCollapsed ? '12px 6px' : '14px 16px',
            borderTop: `1px solid ${c.border}`,
            bgcolor: c.surfaceAlt,
            borderRadius: '0 0 32px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between',
            gap: '8px',
            flexShrink: 0,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
          }}
        >
          {!sidebarCollapsed ? (
            <>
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
                  background: 'transparent',
                  color: c.textMute,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                backgroundColor: c.primary,
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.82rem',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title={`${displayName} (${roleLabel}) - Click to Sign Out`}
            >
              {initials}
            </button>
          )}
        </Box>
      </Box>

      {/* ====================================================================
          MAIN CONTENT AREA (Top Bar + Responsive Viewport)
          ==================================================================== */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top App Bar (Transparent & Borderless, search centered) */}
        <Box
          component="header"
          sx={{
            height: 60,
            bgcolor: 'transparent',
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
          {/* Left Spacer to balance right tools and center search engine */}
          <Box sx={{ flex: 1, display: { xs: 'none', md: 'flex' } }} />

          {/* Search Bar (Centered in the middle) */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              maxWidth: 480,
            }}
          >
            <Box sx={{ width: '100%' }}>
              <GlobalSearch
                darkMode={darkMode}
                borderColor={c.border}
                textColor={c.text}
                mutedColor={c.textMute}
                panelColor={c.surface}
              />
            </Box>
          </Box>

          {/* Right Tools (Unified Capsule Container for the 4 Options) */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            {/* Rectangle with Round Sides (Unified Controls Pill) */}
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 6px',
                borderRadius: '9999px',
                bgcolor: c.surface,
                border: `1px solid ${c.border}`,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
              }}
            >
              <NotificationCenter userId={adminUserId} onBeforeOpen={() => setSettingsOpen(false)} />
            <Box sx={{ width: '1px', height: '18px', bgcolor: c.border, mx: '2px' }} />

            {/* Option 2: Quick Settings Popover (auto-closes on outside click) */}
            <Box sx={{ position: 'relative' }}>
              <button
                type="button"
                className={`hjm-icon-pill-btn${settingsOpen ? ' is-active' : ''}`}
                onClick={() => {
                  setSettingsOpen((o) => !o)
                }}
                aria-label="Quick Settings"
                aria-expanded={settingsOpen}
                title="Settings"
              >
                <SettingsIcon size={16} />
              </button>

              {settingsOpen && (
                <>
                  <Box
                    onClick={() => setSettingsOpen(false)}
                    sx={{ position: 'fixed', inset: 0, zIndex: 60 }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      zIndex: 70,
                      width: 280,
                      bgcolor: c.surface,
                      color: c.text,
                      border: `1px solid ${c.border}`,
                      borderRadius: '14px',
                      boxShadow: '0 14px 34px -4px rgba(0, 0, 0, 0.35)',
                      p: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                    }}
                  >
                    <Box sx={{ fontSize: '0.78rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Quick Settings
                    </Box>

                    {/* Theme Toggle */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Theme</span>
                      <Box sx={{ display: 'flex', gap: '4px', bgcolor: c.surfaceAlt, p: '3px', borderRadius: '8px', border: `1px solid ${c.border}` }}>
                        {[
                          { label: 'Light', active: !darkMode, icon: <Sun size={13} />, onClick: () => setDarkMode(false) },
                          { label: 'Dark', active: darkMode, icon: <Moon size={13} />, onClick: () => setDarkMode(true) },
                        ].map((mode) => (
                          <button
                            key={mode.label}
                            type="button"
                            onClick={mode.onClick}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: mode.active ? c.surface : 'transparent',
                              color: mode.active ? c.primary : c.textMute,
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {mode.icon}
                            <span>{mode.label}</span>
                          </button>
                        ))}
                      </Box>
                    </Box>

                    {/* Text Size */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Text Size</span>
                      <Box sx={{ display: 'flex', gap: '4px', bgcolor: c.surfaceAlt, p: '3px', borderRadius: '8px', border: `1px solid ${c.border}` }}>
                        {textSizes.map((s) => (
                          <button
                            key={s.value}
                            type="button"
                            onClick={() => setUiScale(s.value)}
                            aria-label={s.aria}
                            style={{
                              padding: '5px 9px',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: uiScale === s.value ? c.surface : 'transparent',
                              color: uiScale === s.value ? c.primary : c.textMute,
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {s.label}
                          </button>
                        ))}
                      </Box>
                    </Box>

                    <Box sx={{ height: '1px', bgcolor: c.border }} />

                    {/* System Shortcuts */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <Link
                        to="/admin/about"
                        onClick={() => setSettingsOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          color: c.textSoft,
                          textDecoration: 'none',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                        }}
                      >
                        <Info size={15} />
                        <span>About System</span>
                      </Link>
                    </Box>
                  </Box>
                </>
              )}
            </Box>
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
