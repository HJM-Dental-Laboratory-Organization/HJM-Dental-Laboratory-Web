import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import {
  Inbox,
  PlusCircle,
  Truck,
  FileText,
  CheckCircle2,
  LogOut,
  Sun,
  Moon,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Bell,
  CheckCheck,
} from 'lucide-react'
import { useDesign } from '../theme/design'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useEventStream } from '../hooks/useEventStream'
import { useOfflineOutbox } from '../shared/hooks'
import { api } from '../services/axiosInstance'
import { jobOrderService } from '../services'
import { JobOrder } from '../types/api'
import { ConfirmDialog, Button, useToast } from '../shared/ui'
import DashboardHeader from '../shared/components/DashboardHeader'
import { formatShortDate } from '../shared/utils/dateUtils'
import {
  CaseTracker,
  DigitalRxForm,
  PickupRequests,
  PriceCatalogView,
} from '../features/clientPortal'

export type PortalTab = 'cases' | 'new-rx' | 'pickups' | 'prices'

const textSizes = [
  { label: 'A', value: 100, aria: 'Normal text size' },
  { label: 'A+', value: 115, aria: 'Large text size' },
  { label: 'A++', value: 130, aria: 'Extra large text size' },
]

export default function ClientPortal() {
  const { c, fonts } = useDesign()
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { user, logout } = useAuth()
  const { show: showToast, toast } = useToast()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const rawTab = searchParams.get('tab') as PortalTab
  const validTabs: PortalTab[] = ['cases', 'new-rx', 'pickups', 'prices']
  const [activeTab, setActiveTab] = useState<PortalTab>(
    validTabs.includes(rawTab) ? rawTab : 'cases',
  )

  const [cases, setCases] = useState<JobOrder[]>([])
  const [rxSuccessMsg, setRxSuccessMsg] = useState<string | null>(null)
  const [lastSubmittedCaseId, setLastSubmittedCaseId] = useState<number | null>(null)
  const [pickupCaseId, setPickupCaseId] = useState<number | null>(null)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [alerts, setAlerts] = useState<Array<{
    id: string | number
    title: string
    message: string
    time: string
    read: boolean
  }>>([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('hjm_client_sidebar_collapsed') === 'true'
  })

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      localStorage.setItem('hjm_client_sidebar_collapsed', String(next))
      return next
    })
  }

  const changeTab = (tab: PortalTab) => {
    setActiveTab(tab)
    setSearchParams({ tab })
    setMobileMenuOpen(false)
    setSettingsOpen(false)
    setAlertsOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await api.get('/notifications?limit=10')
      const rows = res.data?.data
      if (Array.isArray(rows)) {
        const readSet = new Set<string>(
          JSON.parse(localStorage.getItem('hjm_client_read_alerts') || '[]')
        )
        setAlerts(
          rows.map((a: any) => ({
            id: a.id,
            title: a.title || 'Case Update',
            message: `${a.case_id || ''} ${a.message || ''}`.trim(),
            time: formatShortDate(a.dateAdded, 'Recent'),
            read: readSet.has(String(a.id)),
          }))
        )
      }
    } catch {
      // Ignore silent background notification errors
    }
  }, [])

  const fetchCases = useCallback(async () => {
    try {
      const res = await jobOrderService.getAll()
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.value)
          ? res.value
          : Array.isArray(res)
            ? res
            : []
      setCases(list)
    } catch {
      // Handled by auth interceptor / empty state
    }
  }, [])

  useEffect(() => {
    fetchCases()
    fetchAlerts()
  }, [fetchCases, fetchAlerts])

  useEventStream((eventType, data) => {
    fetchCases()
    fetchAlerts()

    let msg = ''
    let tone: 'success' | 'error' | 'info' | 'warning' = 'info'
    if (eventType === 'joborder:updated' && data?.jobOrderID) {
      const raw = String(data.jobOrderStatus || '').toLowerCase()
      const st = raw.replace(/-/g, ' ').toUpperCase()
      msg = `Case #${data.jobOrderID} status updated to ${st}.`
      if (raw === 'declined' || raw === 'cancelled') tone = 'error'
      else if (raw === 'completed') tone = 'success'
    } else if (eventType === 'joborder:created' && data?.jobOrderID) {
      msg = `Case #${data.jobOrderID} received by the lab.`
    } else if (eventType === 'pickup:updated' && data?.pickupID) {
      const st = String(data.status || '').replace(/_/g, ' ').toUpperCase()
      msg = `Pick-up PU-${data.pickupID} updated: ${st}.`
      if (data.status === 'received_at_lab') tone = 'success'
    } else if (eventType === 'pickup:created' && data?.pickupID) {
      msg = `Pick-up PU-${data.pickupID} scheduled.`
    }

    if (msg) {
      showToast(msg, tone)
      setAlerts((prev) => [
        {
          id: `live-${Date.now()}`,
          title: 'Live Update',
          message: msg,
          time: 'Just now',
          read: false,
        },
        ...prev.slice(0, 14),
      ])
    }
  })

  const unreadAlertsCount = useMemo(
    () => alerts.filter((a) => !a.read).length,
    [alerts]
  )

  const markAllAlertsRead = () => {
    const ids = alerts.map((a) => String(a.id))
    localStorage.setItem('hjm_client_read_alerts', JSON.stringify(ids))
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))
  }

  const portalUserId = (user as any)?.userID || (user as any)?.id
  useOfflineOutbox(portalUserId, (count) => {
    setRxSuccessMsg(`${count} queued Rx order(s) synced to the lab!`)
    fetchCases()
  })

  const metrics = useMemo(() => {
    const total = cases.length
    const pending = cases.filter((x) =>
      ['new', 'needs-review'].includes(String(x.jobOrderStatus || '').toLowerCase()),
    ).length
    const inProgress = cases.filter(
      (x) => String(x.jobOrderStatus || '').toLowerCase() === 'in-progress',
    ).length
    const completed = cases.filter(
      (x) => String(x.jobOrderStatus || '').toLowerCase() === 'completed',
    ).length
    return { total, pending, inProgress, completed }
  }, [cases])

  const handleRxSuccess = (newOrder: any) => {
    const id = newOrder?.jobOrderID ? Number(newOrder.jobOrderID) : null
    setLastSubmittedCaseId(id)
    setRxSuccessMsg(
      `Case #${id || 'New'} submitted for lab review.`,
    )
    fetchCases()
    changeTab('cases')
  }

  const handleRequestPickupForCase = (caseId: number) => {
    setPickupCaseId(caseId)
    changeTab('pickups')
  }

  const handleLogout = () => {
    setConfirmLogout(false)
    logout()
    navigate('/login')
  }

  const displayName = user?.fullName || user?.name || user?.username || 'Partner Doctor'
  const isLabStaff =
    user?.role === 'admin' || user?.role === 'staff' || user?.role === 'technician'

  const navItems: { id: PortalTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'cases', label: 'My Cases', icon: Inbox, badge: metrics.total },
    { id: 'new-rx', label: 'New Digital Rx', icon: PlusCircle },
    { id: 'pickups', label: 'Pick-up Requests', icon: Truck },
    { id: 'prices', label: 'Price List', icon: FileText },
  ]

  const sidebarWidth = sidebarCollapsed ? 80 : 256

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', bgcolor: c.bg, color: c.text }}>
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <Box
          onClick={() => setMobileMenuOpen(false)}
          sx={{
            position: 'fixed',
            inset: 0,
            bgcolor: 'rgba(0,0,0,0.45)',
            zIndex: 45,
            display: { xs: 'block', md: 'none' },
          }}
        />
      )}

      {/* Floating Left Sidebar (Matches Admin Layout) */}
      <Box
        component="aside"
        sx={{
          width: sidebarWidth,
          flexShrink: 0,
          position: 'fixed',
          top: 14,
          bottom: 14,
          left: 14,
          zIndex: 50,
          bgcolor: c.sidebarBg,
          border: `1px solid ${c.border}`,
          borderRadius: '32px',
          boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)',
          display: { xs: mobileMenuOpen ? 'flex' : 'none', md: 'flex' },
          flexDirection: 'column',
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Brand Crest */}
        <Box
          sx={{
            position: 'relative',
            p: sidebarCollapsed ? '20px 8px 16px' : '22px 16px 18px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            borderBottom: `1px solid ${c.border}`,
          }}
        >
          {/* Collapse Toggle (Admin style on divider line) */}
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
            }}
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
          {!sidebarCollapsed && (
            <Box sx={{ mt: '10px', textAlign: 'center', maxWidth: '100%' }}>
              <Box sx={{ fontSize: '0.96rem', fontWeight: 800, color: c.text, fontFamily: fonts.display }}>
                HJM Dental Lab
              </Box>
              <Box sx={{ fontSize: '0.73rem', color: c.textMute, fontWeight: 500, mt: '2px' }}>
                Client & Dentist Portal
              </Box>
            </Box>
          )}
        </Box>

        {/* Navigation Links (4 clean items) */}
        <Box sx={{ flex: 1, p: '14px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {!sidebarCollapsed && (
            <div className="hjm-sidebar-section-title">Clinic Portal</div>
          )}
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => changeTab(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`hjm-sidebar-pill-link ${active ? 'active' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}
                style={{
                  border: 'none',
                  width: '100%',
                  justifyContent: sidebarCollapsed ? 'center' : 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    flex: sidebarCollapsed ? undefined : 1,
                    minWidth: 0,
                  }}
                >
                  <Icon size={sidebarCollapsed ? 22 : 19} style={{ flexShrink: 0 }} />
                  {!sidebarCollapsed && (
                    <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>
                  )}
                </span>
                {!sidebarCollapsed && item.badge !== undefined && (
                  <span
                    className="hjm-sidebar-badge"
                    style={{
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      flexShrink: 0,
                      backgroundColor: active ? 'rgba(255,255,255,0.22)' : c.surfaceAlt,
                      color: active ? '#FFFFFF' : c.textMute,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}

          {isLabStaff && (
            <Box sx={{ mt: 'auto', pt: 1 }}>
              <Button variant="secondary" size="md" fullWidth onClick={() => navigate('/')}>
                <span>{sidebarCollapsed ? 'Lab' : 'Back to Lab Admin'}</span>
              </Button>
            </Box>
          )}
        </Box>

        {/* Account Footer */}
        <Box
          sx={{
            p: sidebarCollapsed ? '12px 6px' : '14px 16px',
            borderTop: `1px solid ${c.border}`,
            bgcolor: c.surfaceAlt,
            borderRadius: '0 0 32px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between',
            gap: '8px',
          }}
        >
          {!sidebarCollapsed && (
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
                {(displayName || 'CL')
                  .split(' ')
                  .filter(Boolean)
                  .map((w: string) => w[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase()}
              </Box>
              <Box sx={{ minWidth: 0, lineHeight: 1.2 }}>
                <Box sx={{ fontSize: '0.86rem', fontWeight: 600, color: c.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </Box>
                <Box sx={{ fontSize: '0.72rem', color: c.textMute, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.email || 'Partner Clinic'}
                </Box>
              </Box>
            </Box>
          )}
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            aria-label="Sign out"
            title="Sign out"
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
              flexShrink: 0,
            }}
          >
            <LogOut size={16} />
          </button>
        </Box>
      </Box>

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          ml: { xs: 0, md: `${sidebarWidth + 32}px` },
          transition: 'margin-left 0.25s ease',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Minimal Top Header Bar (Matches Admin Topbar) */}
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 30,
            px: { xs: 2, md: 4 },
            py: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor: c.bg,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ display: { xs: 'inline-flex', md: 'none' } }}>
              <button
                type="button"
                className="hjm-icon-pill-btn"
                onClick={() => setMobileMenuOpen((o) => !o)}
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </Box>
          </Box>

          {/* Top-right Notifications & Quick Settings Pill */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              bgcolor: c.surface,
              border: `1px solid ${c.border}`,
              borderRadius: '9999px',
              px: '6px',
              py: '2px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            }}
          >
            {/* Notification Bell */}
            <Box sx={{ position: 'relative' }}>
              <button
                type="button"
                className={`hjm-icon-pill-btn${alertsOpen ? ' is-active' : ''}`}
                onClick={() => {
                  setAlertsOpen((o) => !o)
                  setSettingsOpen(false)
                }}
                aria-label="Notifications"
                aria-expanded={alertsOpen}
                title="Notifications"
                style={{ position: 'relative' }}
              >
                <Bell
                  size={16}
                  className={unreadAlertsCount > 0 ? 'hjm-bell-pending' : undefined}
                />
                {unreadAlertsCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      minWidth: 16,
                      height: 16,
                      padding: '0 4px',
                      borderRadius: 999,
                      backgroundColor: c.danger,
                      color: '#fff',
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <>
                  <Box onClick={() => setAlertsOpen(false)} sx={{ position: 'fixed', inset: 0, zIndex: 60 }} />
                  <Box
                    sx={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      zIndex: 70,
                      width: { xs: 290, sm: 330 },
                      bgcolor: c.surface,
                      color: c.text,
                      border: `1px solid ${c.border}`,
                      borderRadius: '14px',
                      boxShadow: '0 14px 34px -4px rgba(0, 0, 0, 0.35)',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        px: 2,
                        py: 1.5,
                        borderBottom: `1px solid ${c.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Notifications</span>
                      {unreadAlertsCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllAlertsRead}
                          style={{
                            border: 'none',
                            background: 'none',
                            color: c.primary,
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <CheckCheck size={14} /> Mark all read
                        </button>
                      )}
                    </Box>

                    <Box sx={{ maxHeight: 320, overflowY: 'auto' }}>
                      {alerts.length === 0 ? (
                        <Box sx={{ p: 3, textAlign: 'center', fontSize: '0.84rem', color: c.textSoft }}>
                          No notifications yet.
                        </Box>
                      ) : (
                        alerts.map((a) => (
                          <Box
                            key={a.id}
                            onClick={() => {
                              setAlertsOpen(false)
                              changeTab('cases')
                            }}
                            sx={{
                              px: 2,
                              py: 1.35,
                              borderBottom: `1px solid ${c.border}`,
                              bgcolor: a.read ? 'transparent' : `${c.primary}0d`,
                              cursor: 'pointer',
                              '&:hover': { bgcolor: c.surfaceAlt },
                            }}
                          >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                              <span style={{ fontWeight: 700, fontSize: '0.82rem', color: c.text }}>{a.title}</span>
                              <span style={{ fontSize: '0.72rem', color: c.textMute }}>{a.time}</span>
                            </Box>
                            <Box sx={{ fontSize: '0.8rem', color: c.textSoft, mt: '2px' }}>{a.message}</Box>
                          </Box>
                        ))
                      )}
                    </Box>
                  </Box>
                </>
              )}
            </Box>

            <Box sx={{ position: 'relative' }}>
              <button
                type="button"
                className={`hjm-icon-pill-btn${settingsOpen ? ' is-active' : ''}`}
                onClick={() => {
                  setSettingsOpen((o) => !o)
                  setAlertsOpen(false)
                }}
                aria-label="Quick Settings"
                aria-expanded={settingsOpen}
                title="Settings"
              >
                <SettingsIcon size={16} />
              </button>

              {settingsOpen && (
                <>
                  <Box onClick={() => setSettingsOpen(false)} sx={{ position: 'fixed', inset: 0, zIndex: 60 }} />
                  <Box
                    sx={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      zIndex: 70,
                      width: 268,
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
                    <Box sx={{ fontSize: '0.76rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Quick Settings
                    </Box>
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
                  </Box>
                </>
              )}
            </Box>
          </Box>
        </Box>

        {/* Main Workspace */}
        <Box
          component="main"
          sx={{
            flex: 1,
            px: { xs: 2, md: 4 },
            pb: 5,
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <DashboardHeader
            title={navItems.find((n) => n.id === activeTab)?.label || 'Client Portal'}
            subtitle={
              activeTab === 'cases'
                ? 'Track submitted prescriptions, bench progress, and estimated due dates'
                : activeTab === 'new-rx'
                  ? 'Submit a new digital dental laboratory prescription'
                  : activeTab === 'pickups'
                    ? 'Schedule and monitor impression pick-ups from your clinic'
                    : 'Standard laboratory rates for partner clinics'
            }
            stats={
              activeTab === 'cases'
                ? [
                    { label: 'Total Cases', value: metrics.total, tone: 'primary' },
                    { label: 'Needs Review', value: metrics.pending, tone: 'warning' },
                    { label: 'In Production', value: metrics.inProgress, tone: 'primary' },
                    { label: 'Completed', value: metrics.completed, tone: 'success' },
                  ]
                : undefined
            }
            action={
              activeTab === 'cases' ? (
                <Button
                  variant="primary"
                  size="md"
                  icon={<PlusCircle size={16} />}
                  onClick={() => changeTab('new-rx')}
                >
                  New Digital Rx
                </Button>
              ) : null
            }
          />

          {rxSuccessMsg && (
            <Box
              sx={{
                p: '14px 18px',
                borderRadius: '12px',
                bgcolor: c.successSoft,
                border: `1px solid ${c.success}`,
                color: c.success,
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <CheckCircle2 size={18} /> {rxSuccessMsg}
              </span>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {lastSubmittedCaseId && (
                  <Button
                    variant="secondary"
                    size="md"
                    icon={<Truck size={14} />}
                    onClick={() => handleRequestPickupForCase(lastSubmittedCaseId)}
                  >
                    Schedule Pick-up
                  </Button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setRxSuccessMsg(null)
                    setLastSubmittedCaseId(null)
                  }}
                  style={{ border: 'none', background: 'none', color: c.success, cursor: 'pointer', fontSize: '1.1rem' }}
                >
                  ×
                </button>
              </Box>
            </Box>
          )}

          {activeTab === 'cases' && (
            <CaseTracker
              cases={cases}
              onRefresh={fetchCases}
              onRequestPickup={(jo) => handleRequestPickupForCase(jo.jobOrderID)}
            />
          )}
          {activeTab === 'new-rx' && (
            <DigitalRxForm onSuccess={handleRxSuccess} onCancel={() => changeTab('cases')} />
          )}
          {activeTab === 'pickups' && (
            <PickupRequests
              cases={cases}
              initialCaseId={pickupCaseId}
              onClearInitialCase={() => setPickupCaseId(null)}
            />
          )}
          {activeTab === 'prices' && <PriceCatalogView />}
        </Box>
      </Box>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign Out of Client Portal"
        message="Are you sure you want to end your session?"
        confirmLabel="Sign out"
        danger
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />

      {toast}
    </Box>
  )
}
