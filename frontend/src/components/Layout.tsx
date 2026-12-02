import React, { useEffect, useMemo, useState } from 'react'
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  Home,
  Inbox,
  Send,
  FileText,
  Calendar,
  BarChart3,
  CheckSquare,
  Database,
  Settings as SettingsIcon,
  Info,
  Users,
  LogOut,
  Sun,
  Moon,
  Bell,
  Maximize2,
  Minimize2,
  CheckCheck,
  Trash2,
  CheckCircle2,
  Truck,
  X,
  Sparkles,
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useDesign } from '../theme/design'
import { useEventStream } from '../hooks/useEventStream'
import { useOfflineOutbox } from '../shared/hooks'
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
  { text: 'About Us', path: '/about', icon: Info },
]

const adminNav: NavItem[] = [
  { text: 'Staff Management', path: '/admin/invite', icon: Users },
]

const textSizes = [
  { label: 'A', value: 100, aria: 'Normal text size' },
  { label: 'A+', value: 115, aria: 'Large text size' },
  { label: 'A++', value: 130, aria: 'Extra large text size' },
]

interface AlertItem {
  id: number | string
  case_id?: string
  title?: string
  message: string
  status?: string
  time?: string
  read?: boolean
}

const READ_ALERTS_KEY = 'hjm_read_alert_ids'
const DISMISSED_ALERTS_KEY = 'hjm_dismissed_alert_ids'

const readStoredIds = (key: string): Set<string> => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>()
  } catch {
    return new Set<string>()
  }
}

const writeStoredIds = (key: string, ids: Set<string>) => {
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(ids)))
  } catch {
    // Non-blocking
  }
}

const enrichAlerts = (items: any[]): AlertItem[] => {
  const readIds = readStoredIds(READ_ALERTS_KEY)
  const dismissedIds = readStoredIds(DISMISSED_ALERTS_KEY)
  return items
    .filter((a) => !dismissedIds.has(String(a.id)))
    .map((a, i) => ({
      id: a.id ?? `alert-${i + 1}`,
      case_id: a.case_id || `#${a.id || i + 1}`,
      title:
        a.title ||
        (a.status === 'pending'
          ? 'Needs Review'
          : a.status === 'accepted'
            ? 'In Production'
            : a.status === 'ready'
              ? 'Completed & Ready'
              : 'Laboratory Update'),
      message: a.message || 'Notification update',
      status: a.status || 'pending',
      time: a.dateAdded
        ? new Date(a.dateAdded).toLocaleDateString([], { month: 'short', day: 'numeric' })
        : '',
      read: Boolean(a.read) || readIds.has(String(a.id)),
    }))
}

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { user, logout } = useAuth()
  const { c, fonts } = useDesign()
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [alertsMaximized, setAlertsMaximized] = useState(false)

  useEffect(() => {
    setSettingsOpen(false)
    setAlertsOpen(false)
  }, [location.pathname])
  const [alertFilter, setAlertFilter] = useState<'all' | 'unread'>('all')
  const [maxSearch, setMaxSearch] = useState('')
  const [maxStatusFilter, setMaxStatusFilter] = useState('all')
  const [alerts, setAlerts] = useState<AlertItem[]>([])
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



  const fetchAlerts = React.useCallback(() => {
    api
      .get('/notifications?limit=10')
      .then((res) => {
        const data = res.data?.data
        if (Array.isArray(data)) {
          setAlerts(enrichAlerts(data))
        }
      })
      .catch(() => {})
  }, [])

  // Real notifications from API + real-time SSE refresh
  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  useEventStream(() => {
    fetchAlerts()
  })

  const adminUserId = (user as any)?.userID || (user as any)?.id
  useOfflineOutbox(adminUserId, () => {
    fetchAlerts()
  })

  const unreadCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts])

  const markAllRead = () => {
    const nextRead = readStoredIds(READ_ALERTS_KEY)
    alerts.forEach((a) => nextRead.add(String(a.id)))
    writeStoredIds(READ_ALERTS_KEY, nextRead)
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))
  }

  const clearAllAlerts = () => {
    const nextDismissed = readStoredIds(DISMISSED_ALERTS_KEY)
    alerts.forEach((a) => nextDismissed.add(String(a.id)))
    writeStoredIds(DISMISSED_ALERTS_KEY, nextDismissed)
    setAlerts([])
  }

  const dismissAlert = (id: number | string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const nextDismissed = readStoredIds(DISMISSED_ALERTS_KEY)
    nextDismissed.add(String(id))
    writeStoredIds(DISMISSED_ALERTS_KEY, nextDismissed)
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }

  const handleAlertClick = (alert: AlertItem) => {
    const nextRead = readStoredIds(READ_ALERTS_KEY)
    nextRead.add(String(alert.id))
    writeStoredIds(READ_ALERTS_KEY, nextRead)
    setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, read: true } : a)))
    setAlertsOpen(false)
    setAlertsMaximized(false)
    navigate('/in')
  }

  const filteredDropdownAlerts = useMemo(() => {
    if (alertFilter === 'unread') return alerts.filter((a) => !a.read)
    return alerts
  }, [alerts, alertFilter])

  const filteredMaxAlerts = useMemo(() => {
    const q = maxSearch.trim().toLowerCase()
    return alerts.filter((a) => {
      const matchesSearch =
        !q ||
        a.message.toLowerCase().includes(q) ||
        (a.case_id || '').toLowerCase().includes(q) ||
        (a.title || '').toLowerCase().includes(q)
      const matchesStatus =
        maxStatusFilter === 'all' ||
        (maxStatusFilter === 'unread' && !a.read) ||
        (maxStatusFilter === 'pending' && a.status === 'pending') ||
        (maxStatusFilter === 'accepted' && (a.status === 'accepted' || a.status === 'ready'))
      return matchesSearch && matchesStatus
    })
  }, [alerts, maxSearch, maxStatusFilter])

  const renderAlertIcon = (status?: string) => {
    switch (status) {
      case 'pending':
        return <Inbox size={15} style={{ color: c.primary }} />
      case 'accepted':
        return <CheckCircle2 size={15} style={{ color: c.success }} />
      case 'ready':
        return <Truck size={15} style={{ color: c.info }} />
      default:
        return <Bell size={15} style={{ color: c.warning }} />
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAlertsOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Client/Dentist role guard: separate client portal from admin portal
  useEffect(() => {
    if (user?.role === 'client' || user?.role === 'dentist') {
      navigate('/portal', { replace: true })
    }
  }, [user?.role, navigate])

  // Close alerts on navigate
  useEffect(() => {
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {items.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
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

          <Link to="/" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Circular Emblem Crest */}
            <Box
              sx={{
                width: sidebarCollapsed ? 48 : 68,
                height: sidebarCollapsed ? 48 : 68,
                borderRadius: '50%',
                border: `2px solid ${c.primary}`,
                bgcolor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                transition: 'all 0.25s ease',
                overflow: 'hidden',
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
                  transform: 'translate(-2px, 2px) scale(1.25)',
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

          {user?.role === 'admin' && (
            <>
              {!sidebarCollapsed ? (
                <div className="hjm-sidebar-section-title" style={{ marginTop: '8px' }}>Admin</div>
              ) : (
                <Box sx={{ width: '28px', height: '1px', bgcolor: c.border, my: '10px', mx: 'auto' }} />
              )}
              {renderNavList(adminNav)}
            </>
          )}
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
              {/* Option 1: Notifications Bell */}
              <Box sx={{ position: 'relative' }}>
                <button
                  type="button"
                  className={`hjm-icon-pill-btn${alertsOpen ? ' is-active' : ''}`}
                  onClick={() => {
                    setSettingsOpen(false)
                    setAlertsOpen((o) => !o)
                  }}
                  aria-label="Notifications"
                  style={{ position: 'relative' }}
                  title="Notifications"
                >
                  <Bell size={15} />
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 1,
                        right: 1,
                        minWidth: 15,
                        height: 15,
                        padding: '0 3px',
                        borderRadius: '8px',
                        backgroundColor: c.warning,
                        color: '#FFFFFF',
                        fontSize: '0.62rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
                      }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Popover Dropdown */}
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
                      width: { xs: 'calc(100vw - 32px)', sm: 380 },
                      maxWidth: 380,
                      bgcolor: c.surface,
                      color: c.text,
                      border: `1px solid ${c.border}`,
                      borderRadius: '12px',
                      boxShadow: '0 14px 34px -4px rgba(0, 0, 0, 0.4)',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Popover Header */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 16px',
                        borderBottom: `1px solid ${c.border}`,
                        bgcolor: c.surface,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Bell size={16} style={{ color: c.primary }} />
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: c.text }}>
                          Notification
                        </span>
                        {unreadCount > 0 ? (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 800,
                              padding: '2px 7px',
                              borderRadius: '10px',
                              backgroundColor: c.primarySoft,
                              color: c.primary,
                            }}
                          >
                            {unreadCount} new
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              padding: '2px 7px',
                              borderRadius: '10px',
                              backgroundColor: c.surfaceAlt,
                              color: c.textMute,
                            }}
                          >
                            {alerts.length} total
                          </span>
                        )}
                      </Box>

                      {/* Header Actions: Maximize, Mark Read, Close */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setAlertsOpen(false)
                            setAlertsMaximized(true)
                          }}
                          title="View as Maximum"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 28,
                            height: 28,
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: 'transparent',
                            color: c.textSoft,
                            cursor: 'pointer',
                          }}
                        >
                          <Maximize2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={markAllRead}
                          title="Mark all as read"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 28,
                            height: 28,
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: 'transparent',
                            color: c.textSoft,
                            cursor: 'pointer',
                          }}
                        >
                          <CheckCheck size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setAlertsOpen(false)}
                          title="Close"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 28,
                            height: 28,
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: 'transparent',
                            color: c.textMute,
                            cursor: 'pointer',
                          }}
                        >
                          <X size={15} />
                        </button>
                      </Box>
                    </Box>

                    {/* Filter Tabs in Popover */}
                    <Box
                      sx={{
                        display: 'flex',
                        gap: '6px',
                        padding: '8px 12px',
                        borderBottom: `1px solid ${c.border}`,
                        bgcolor: c.surfaceAlt,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setAlertFilter('all')}
                        style={{
                          padding: '3px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '0.76rem',
                          fontWeight: alertFilter === 'all' ? 700 : 500,
                          backgroundColor: alertFilter === 'all' ? c.primary : 'transparent',
                          color: alertFilter === 'all' ? '#FFFFFF' : c.textMute,
                          cursor: 'pointer',
                        }}
                      >
                        All ({alerts.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setAlertFilter('unread')}
                        style={{
                          padding: '3px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '0.76rem',
                          fontWeight: alertFilter === 'unread' ? 700 : 500,
                          backgroundColor: alertFilter === 'unread' ? c.primary : 'transparent',
                          color: alertFilter === 'unread' ? '#FFFFFF' : c.textMute,
                          cursor: 'pointer',
                        }}
                      >
                        Unread ({unreadCount})
                      </button>
                    </Box>

                    {/* Scrollable Notifications List */}
                    <Box sx={{ maxHeight: 310, overflowY: 'auto', padding: '6px' }}>
                      {filteredDropdownAlerts.length === 0 ? (
                        <Box sx={{ padding: '24px 16px', textAlign: 'center', color: c.textMute }}>
                          <CheckCircle2 size={24} style={{ color: c.success, margin: '0 auto 6px auto', display: 'block' }} />
                          <span style={{ fontSize: '0.84rem' }}>No alerts in this view</span>
                        </Box>
                      ) : (
                        filteredDropdownAlerts.map((a) => (
                          <Box
                            key={a.id}
                            onClick={() => handleAlertClick(a)}
                            sx={{
                              display: 'flex',
                              alignItems: 'start',
                              gap: '10px',
                              padding: '10px 12px',
                              borderRadius: '8px',
                              marginBottom: '4px',
                              cursor: 'pointer',
                              borderLeft: !a.read ? `3px solid ${c.primary}` : '3px solid transparent',
                              bgcolor: !a.read ? c.surfaceAlt : 'transparent',
                              transition: 'all 0.12s ease',
                              '&:hover': {
                                bgcolor: c.surfaceAlt,
                                '& .dismiss-btn': { opacity: 1 },
                              },
                            }}
                          >
                            {/* Category Icon */}
                            <Box
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '50%',
                                bgcolor: c.surface,
                                border: `1px solid ${c.border}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                marginTop: '2px',
                              }}
                            >
                              {renderAlertIcon(a.status)}
                            </Box>

                            {/* Message & Meta */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                                {a.case_id && (
                                  <span
                                    style={{
                                      fontSize: '0.72rem',
                                      fontWeight: 700,
                                      padding: '1px 5px',
                                      borderRadius: '4px',
                                      backgroundColor: c.surface,
                                      border: `1px solid ${c.border}`,
                                      color: c.text,
                                    }}
                                  >
                                    {a.case_id}
                                  </span>
                                )}
                                <span style={{ fontSize: '0.82rem', fontWeight: !a.read ? 700 : 600, color: c.text }}>
                                  {a.title}
                                </span>
                                <span style={{ fontSize: '0.7rem', color: c.textMute, marginLeft: 'auto' }}>
                                  {a.time}
                                </span>
                              </Box>

                              <Box
                                sx={{
                                  fontSize: '0.78rem',
                                  color: c.textSoft,
                                  lineHeight: 1.35,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                }}
                              >
                                {a.message}
                              </Box>
                            </Box>

                            {/* Dismiss single button */}
                            <button
                              type="button"
                              className="dismiss-btn"
                              onClick={(e) => dismissAlert(a.id, e)}
                              title="Dismiss"
                              style={{
                                opacity: 0,
                                border: 'none',
                                background: 'transparent',
                                color: c.textMute,
                                cursor: 'pointer',
                                padding: 2,
                                transition: 'opacity 0.15s ease',
                              }}
                            >
                              <X size={13} />
                            </button>
                          </Box>
                        ))
                      )}
                    </Box>

                    {/* Popover Footer */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderTop: `1px solid ${c.border}`,
                        bgcolor: c.surfaceAlt,
                        fontSize: '0.78rem',
                      }}
                    >
                      <button
                        type="button"
                        onClick={markAllRead}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: c.textSoft,
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        Mark all read
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAlertsOpen(false)
                          setAlertsMaximized(true)
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          border: 'none',
                          background: 'transparent',
                          color: c.primary,
                          fontWeight: 700,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        <span>View as Maximum</span>
                        <Maximize2 size={13} />
                      </button>
                    </Box>
                  </Box>
                </>
              )}
            </Box>

            <Box sx={{ width: '1px', height: '18px', bgcolor: c.border, mx: '2px' }} />

            {/* Option 2: Quick Settings Popover (auto-closes on outside click) */}
            <Box sx={{ position: 'relative' }}>
              <button
                type="button"
                className={`hjm-icon-pill-btn${settingsOpen ? ' is-active' : ''}`}
                onClick={() => {
                  setAlertsOpen(false)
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
                      {user?.role === 'admin' && (
                        <Link
                          to="/admin/invite"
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
                          <Users size={15} />
                          <span>Staff Management</span>
                        </Link>
                      )}
                      <Link
                        to="/about"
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

        {/* ====================================================================
            MAXIMIZED FULL NOTIFICATION CENTER MODAL
            ==================================================================== */}
        <Dialog
          open={alertsMaximized}
          onClose={() => setAlertsMaximized(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              bgcolor: c.surface,
              color: c.text,
              borderRadius: '16px',
              border: `1px solid ${c.border}`,
              backgroundImage: 'none',
              boxShadow: '0 24px 48px -12px rgba(0, 0, 0, 0.5)',
              overflow: 'hidden',
            },
          }}
        >
          {/* Maximized Header Bar */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 24px',
              borderBottom: `1px solid ${c.border}`,
              bgcolor: c.surface,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: c.primarySoft,
                  color: c.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Bell size={18} />
              </Box>
              <Box>
                <Box sx={{ fontWeight: 700, fontSize: '1.1rem', color: c.text }}>
                  Laboratory Notification Center
                </Box>
                <Box sx={{ fontSize: '0.78rem', color: c.textMute }}>
                  {unreadCount} unread • {alerts.length} total laboratory alerts
                </Box>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={markAllRead}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: `1px solid ${c.border}`,
                  backgroundColor: c.surfaceAlt,
                  color: c.text,
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <CheckCheck size={14} />
                <span>Mark all as read</span>
              </button>

              <button
                type="button"
                onClick={clearAllAlerts}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: `1px solid ${c.border}`,
                  backgroundColor: c.surfaceAlt,
                  color: c.danger,
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={14} />
                <span>Clear all</span>
              </button>

              <button
                type="button"
                onClick={() => setAlertsMaximized(false)}
                title="Minimize / Close"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 34,
                  height: 34,
                  borderRadius: '8px',
                  border: `1px solid ${c.border}`,
                  backgroundColor: c.surfaceAlt,
                  color: c.text,
                  cursor: 'pointer',
                  marginLeft: '4px',
                }}
              >
                <Minimize2 size={16} />
              </button>
            </Box>
          </Box>

          <DialogContent sx={{ padding: '20px 24px', bgcolor: c.surface }}>
            {/* Toolbar: Search + Category Filters */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: '12px',
                alignItems: { xs: 'stretch', sm: 'center' },
                justifyContent: 'space-between',
                marginBottom: '18px',
              }}
            >
              {/* Search input */}
              <Box sx={{ position: 'relative', flex: '1 1 260px', maxWidth: { sm: 340 } }}>
                <Search
                  size={16}
                  color={c.textMute}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  className="hjm-input"
                  type="search"
                  placeholder="Filter notifications or case IDs..."
                  value={maxSearch}
                  onChange={(e) => setMaxSearch(e.target.value)}
                  style={{ paddingLeft: 36, height: 36, fontSize: '0.84rem' }}
                />
              </Box>

              {/* Status Filter Buttons */}
              <Box sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {[
                  { value: 'all', label: `All (${alerts.length})` },
                  { value: 'unread', label: `Unread (${unreadCount})` },
                  { value: 'pending', label: 'Orders' },
                  { value: 'accepted', label: 'Approvals & Delivery' },
                ].map((tab) => {
                  const active = maxStatusFilter === tab.value
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setMaxStatusFilter(tab.value)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: `1px solid ${active ? c.primary : c.border}`,
                        backgroundColor: active ? c.primary : c.surfaceAlt,
                        color: active ? '#FFFFFF' : c.text,
                        fontWeight: active ? 700 : 500,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </Box>
            </Box>

            {/* Maximized Alerts List */}
            <Box sx={{ maxHeight: '55vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '4px' }}>
              {filteredMaxAlerts.length === 0 ? (
                <Box sx={{ padding: '48px 16px', textAlign: 'center', color: c.textMute }}>
                  <Sparkles size={32} style={{ color: c.primary, margin: '0 auto 12px auto', display: 'block' }} />
                  <Box sx={{ fontWeight: 700, fontSize: '1rem', color: c.text, marginBottom: '4px' }}>
                    All caught up!
                  </Box>
                  <Box sx={{ fontSize: '0.85rem' }}>No notifications matched your current filter.</Box>
                </Box>
              ) : (
                filteredMaxAlerts.map((a) => (
                  <Box
                    key={a.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '16px',
                      padding: '14px 18px',
                      borderRadius: '10px',
                      border: `1px solid ${c.border}`,
                      borderLeft: !a.read ? `4px solid ${c.primary}` : `1px solid ${c.border}`,
                      bgcolor: !a.read ? c.surfaceAlt : c.surface,
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        borderColor: c.primary,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}>
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '10px',
                          bgcolor: c.surface,
                          border: `1px solid ${c.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {renderAlertIcon(a.status)}
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px', flexWrap: 'wrap' }}>
                          {a.case_id && (
                            <span
                              style={{
                                fontSize: '0.74rem',
                                fontWeight: 800,
                                padding: '1px 6px',
                                borderRadius: '4px',
                                backgroundColor: c.primarySoft,
                                color: c.primary,
                              }}
                            >
                              {a.case_id}
                            </span>
                          )}
                          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: c.text }}>
                            {a.title}
                          </span>
                          <span style={{ fontSize: '0.74rem', color: c.textMute }}>
                            • {a.time}
                          </span>
                        </Box>
                        <Box sx={{ fontSize: '0.84rem', color: c.textSoft, lineHeight: 1.4 }}>
                          {a.message}
                        </Box>
                      </Box>
                    </Box>

                    {/* Action buttons on the card */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => handleAlertClick(a)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: `1px solid ${c.border}`,
                          backgroundColor: c.surface,
                          color: c.primary,
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <span>View Case</span>
                        <ArrowRight size={13} />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => dismissAlert(a.id, e)}
                        title="Dismiss notification"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 30,
                          height: 30,
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: c.textMute,
                          cursor: 'pointer',
                        }}
                      >
                        <X size={15} />
                      </button>
                    </Box>
                  </Box>
                ))
              )}
            </Box>
          </DialogContent>
        </Dialog>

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
