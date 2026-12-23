import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  Inbox,
  Maximize2,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import { useDesign } from '../../theme/design'
import { api } from '../../services/axiosInstance'
import { useEventStream } from '../../hooks/useEventStream'
import { useOfflineOutbox } from '../../shared/hooks'

export interface AlertItem {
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
        ? new Date(a.dateAdded).toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
          })
        : '',
      read: Boolean(a.read) || readIds.has(String(a.id)),
    }))
}

export const NotificationCenter: React.FC<{
  userId?: number
  onBeforeOpen?: () => void
}> = ({ userId, onBeforeOpen }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { c } = useDesign()

  const [alertsOpen, setAlertsOpen] = useState(false)
  const [alertsMaximized, setAlertsMaximized] = useState(false)
  const [alertFilter, setAlertFilter] = useState<'all' | 'unread'>('all')
  const [maxSearch, setMaxSearch] = useState('')
  const [maxStatusFilter, setMaxStatusFilter] = useState('all')
  const [alerts, setAlerts] = useState<AlertItem[]>([])

  useEffect(() => {
    setAlertsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAlertsOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const fetchAlerts = useCallback(() => {
    api
      .get('/notifications?limit=10')
      .then((res) => {
        const data = res.data?.data
        if (Array.isArray(data)) setAlerts(enrichAlerts(data))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  useEventStream(() => {
    fetchAlerts()
  })

  useOfflineOutbox(userId, () => {
    fetchAlerts()
  })

  const unreadCount = useMemo(
    () => alerts.filter((a) => !a.read).length,
    [alerts],
  )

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
    setAlerts((prev) =>
      prev.map((a) => (a.id === alert.id ? { ...a, read: true } : a)),
    )
    setAlertsOpen(false)
    setAlertsMaximized(false)
    const numericId = String(alert.case_id || '').replace(/[^0-9]/g, '')
    navigate(numericId ? `/admin/in?caseId=${numericId}` : '/admin/in')
  }

  const filteredDropdownAlerts = useMemo(
    () => (alertFilter === 'unread' ? alerts.filter((a) => !a.read) : alerts),
    [alerts, alertFilter],
  )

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
        (maxStatusFilter === 'accepted' &&
          (a.status === 'accepted' || a.status === 'ready'))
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

  return (
    <>
      <Box sx={{ position: 'relative' }}>
        <button
          type="button"
          className={`hjm-icon-pill-btn${alertsOpen ? ' is-active' : ''}`}
          onClick={() => {
            onBeforeOpen?.()
            setAlertsOpen((prev) => !prev)
          }}
          aria-label="Notifications"
          aria-expanded={alertsOpen}
          style={{ position: 'relative' }}
          title="Notifications"
        >
          <Bell
            size={16}
            className={unreadCount > 0 ? 'hjm-bell-pending' : undefined}
          />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 6,
                right: 6,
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
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: '12px 16px',
                  borderBottom: `1px solid ${c.border}`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Bell size={16} style={{ color: c.primary }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                    Notifications
                  </span>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '10px',
                      backgroundColor: unreadCount > 0 ? c.primarySoft : c.surfaceAlt,
                      color: unreadCount > 0 ? c.primary : c.textMute,
                    }}
                  >
                    {unreadCount > 0 ? `${unreadCount} new` : '0 unread'}
                  </span>
                </Box>
                <Box sx={{ display: 'flex', gap: '4px' }}>
                  {(['all', 'unread'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setAlertFilter(f)}
                      style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor:
                          alertFilter === f ? c.primarySoft : 'transparent',
                        color: alertFilter === f ? c.primary : c.textMute,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        textTransform: 'capitalize',
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </Box>
              </Box>

              <Box sx={{ maxHeight: 320, overflowY: 'auto' }}>
                {filteredDropdownAlerts.length === 0 ? (
                  <Box sx={{ p: 3, textAlign: 'center', color: c.textMute, fontSize: '0.84rem' }}>
                    No notifications to show.
                  </Box>
                ) : (
                  filteredDropdownAlerts.map((a) => (
                    <Box
                      key={a.id}
                      onClick={() => handleAlertClick(a)}
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '10px',
                        p: '11px 16px',
                        borderBottom: `1px solid ${c.border}`,
                        bgcolor: a.read ? 'transparent' : c.surfaceAlt,
                        cursor: 'pointer',
                        '&:hover': { bgcolor: c.surfaceAlt },
                      }}
                    >
                      <Box sx={{ display: 'flex', gap: '10px', minWidth: 0 }}>
                        <Box sx={{ mt: '2px' }}>{renderAlertIcon(a.status)}</Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Box sx={{ fontWeight: 700, fontSize: '0.84rem' }}>
                            {a.case_id} · {a.title}
                          </Box>
                          <Box
                            sx={{
                              fontSize: '0.78rem',
                              color: c.textSoft,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {a.message}
                          </Box>
                        </Box>
                      </Box>
                      <button
                        type="button"
                        onClick={(e) => dismissAlert(a.id, e)}
                        title="Dismiss"
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: c.textMute,
                          cursor: 'pointer',
                          padding: 2,
                        }}
                      >
                        <X size={13} />
                      </button>
                    </Box>
                  ))
                )}
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: '10px 14px',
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
                  <span>View All</span>
                  <Maximize2 size={13} />
                </button>
              </Box>
            </Box>
          </>
        )}
      </Box>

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
            overflow: 'hidden',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: '16px 24px',
            borderBottom: `1px solid ${c.border}`,
          }}
        >
          <Box>
            <Box sx={{ fontWeight: 700, fontSize: '1.05rem' }}>
              Laboratory Notification Center
            </Box>
            <Box sx={{ fontSize: '0.78rem', color: c.textMute }}>
              {unreadCount} unread · {alerts.length} total alerts
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: '8px' }}>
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
              <span>Mark all read</span>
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
              <span>Clear</span>
            </button>
          </Box>
        </Box>

        <DialogContent sx={{ p: '16px 24px' }}>
          <Box sx={{ display: 'flex', gap: '10px', mb: 2, flexWrap: 'wrap' }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flex: '1 1 220px',
                px: 1.5,
                height: 38,
                borderRadius: '8px',
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
              }}
            >
              <Search size={15} color={c.textMute} />
              <input
                type="text"
                value={maxSearch}
                onChange={(e) => setMaxSearch(e.target.value)}
                placeholder="Search alerts..."
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: c.text,
                  fontSize: '0.86rem',
                }}
              />
            </Box>
            <select
              value={maxStatusFilter}
              onChange={(e) => setMaxStatusFilter(e.target.value)}
              className="hjm-input"
              style={{ width: 'auto', minHeight: 38 }}
            >
              <option value="all">All</option>
              <option value="unread">Unread</option>
              <option value="pending">Needs Review</option>
              <option value="accepted">Production / Ready</option>
            </select>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: 420, overflowY: 'auto' }}>
            {filteredMaxAlerts.map((a) => (
              <Box
                key={a.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  p: '12px 14px',
                  borderRadius: '10px',
                  border: `1px solid ${c.border}`,
                  bgcolor: a.read ? 'transparent' : c.surfaceAlt,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  {renderAlertIcon(a.status)}
                  <Box sx={{ minWidth: 0 }}>
                    <Box sx={{ fontWeight: 700, fontSize: '0.88rem' }}>
                      {a.case_id} · {a.title}{' '}
                      <span style={{ fontWeight: 400, color: c.textMute, fontSize: '0.76rem' }}>
                        {a.time}
                      </span>
                    </Box>
                    <Box sx={{ fontSize: '0.82rem', color: c.textSoft }}>{a.message}</Box>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: c.textMute,
                      cursor: 'pointer',
                      padding: 4,
                    }}
                  >
                    <X size={15} />
                  </button>
                </Box>
              </Box>
            ))}
            {filteredMaxAlerts.length === 0 && (
              <Box sx={{ p: 4, textAlign: 'center', color: c.textMute }}>
                No matching notifications.
              </Box>
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </>
  )
}
