import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, CircularProgress, Alert, Tooltip, Snackbar } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../shared/components/DashboardHeader'
import { api } from '../services/axiosInstance'
import { Inbox, Send, FileText, Calendar, RotateCw, CheckCircle, Clock, AlertCircle } from 'lucide-react'

interface Update {
  id: number
  case_id: string
  message: string
  status: 'ok' | 'pend' | 'err'
  created_at: string
}

interface Notification {
  id: number
  case_id: string
  message: string
  status: 'accepted' | 'declined' | 'pending'
}

const DashboardDB: React.FC = () => {
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const [filterStatus, setFilterStatus] = useState<'all' | 'accepted' | 'declined' | 'pending'>(
    'all',
  )
  const [kpis, setKpis] = useState({ total: 0, accepted: 0, declined: 0, pending: 0 })
  const [updates, setUpdates] = useState<Update[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [dailyData, setDailyData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const pieCanvasRef = useRef<HTMLCanvasElement>(null)
  const lineCanvasRef = useRef<HTMLCanvasElement>(null)

  const bgColor = darkMode ? '#0b0f19' : '#f8fafc'
  const panelColor = darkMode ? '#131b2e' : '#ffffff'
  const panel2Color = darkMode ? '#1e293b' : '#f1f5f9'
  const textColor = darkMode ? '#ffffff' : '#0f172a'
  const borderColor = darkMode ? '#334155' : '#cbd5e1'
  const mutedColor = darkMode ? '#94a3b8' : '#475569'

  // Fetch dashboard data
  const fetchDashboardData = async (isManual = false) => {
    try {
      if (isManual) setIsRefreshing(true)
      setError(null)

      // 1. Fetch status overview (KPIs)
      try {
        const statusRes = await api.get('/dashboard/status-overview')
        const statusData = statusRes.data?.data?.summary || statusRes.data?.data || {}
        setKpis({
          total: statusData.totalCases || statusData.totalJobOrders || 0,
          accepted: statusData.accepted || 0,
          declined: statusData.declined || 0,
          pending: statusData.pending || 0,
        })
      } catch (statusErr) {
        // Fallback to /dashboard/stats
        const fallbackRes = await api.get('/dashboard/stats')
        const stats = fallbackRes.data?.data || {}
        const byStatus = stats.jobOrdersByStatus || {}
        const total = stats.totalJobOrders || 0
        const accepted = (byStatus.accepted || 0) + (byStatus.completed || 0)
        const declined = (byStatus.declined || 0) + (byStatus.cancelled || 0)
        setKpis({
          total,
          accepted,
          declined,
          pending: Math.max(0, total - (accepted + declined)),
        })
      }

      // 2. Fetch updates
      try {
        const updatesRes = await api.get('/dashboard/current-updates?limit=10')
        setUpdates(updatesRes.data?.data || [])
      } catch (e) {
        console.warn('Updates fallback:', e)
      }

      // 3. Fetch notifications
      try {
        const notificationsRes = await api.get('/notifications?limit=10')
        setNotifications(notificationsRes.data?.data || [])
      } catch (e) {
        console.warn('Notifications fallback:', e)
      }

      // 4. Fetch daily cases
      try {
        const dailyRes = await api.get('/dashboard/daily-cases?days=10')
        setDailyData(dailyRes.data?.data?.daily || [])
      } catch (e) {
        console.warn('Daily stats fallback:', e)
      }

      if (isManual) {
        setSnackbarMessage('Dashboard data updated successfully!')
      }
    } catch (err: any) {
      console.warn('Dashboard fetch notice:', err)
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
    const interval = setInterval(() => fetchDashboardData(false), 30000)
    return () => clearInterval(interval)
  }, [])

  const filteredNotifications =
    filterStatus === 'all' ? notifications : notifications.filter((n) => n.status === filterStatus)

  // Draw pie chart
  useEffect(() => {
    const canvas = pieCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.round(rect.width * ratio)
    canvas.height = Math.round(rect.height * ratio)
    ctx.scale(ratio, ratio)

    const cx = rect.width / 2
    const cy = rect.height / 2
    const r = Math.min(cx, cy) - 14
    const total = kpis.total || 1
    const values = [kpis.accepted, kpis.declined, kpis.pending]
    const colors = ['#10b981', '#ef4444', '#f59e0b']
    const labels = ['Accepted', 'Declined', 'Pending']

    ctx.clearRect(0, 0, rect.width, rect.height)

    let angle = -Math.PI / 2
    values.forEach((v, i) => {
      const slice = (v / total) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, angle, angle + slice)
      ctx.closePath()
      ctx.fillStyle = colors[i]
      ctx.fill()
      angle += slice
    })

    // Legend
    ctx.fillStyle = textColor
    ctx.font = 'bold 13px system-ui'
    labels.forEach((lbl, i) => {
      const y = 20 + i * 22
      ctx.fillStyle = colors[i]
      ctx.fillRect(10, y - 11, 12, 12)
      ctx.fillStyle = textColor
      ctx.fillText(`${lbl}: ${values[i]}`, 28, y)
    })
  }, [kpis, darkMode, textColor])

  // Draw trend line chart
  useEffect(() => {
    const canvas = lineCanvasRef.current
    if (!canvas || dailyData.length === 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.round(rect.width * ratio)
    canvas.height = Math.round(rect.height * ratio)
    ctx.scale(ratio, ratio)

    const w = rect.width
    const h = rect.height
    const pad = 32
    const innerW = w - pad * 2
    const innerH = h - pad * 2

    ctx.clearRect(0, 0, w, h)

    ctx.strokeStyle = borderColor
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(pad, pad)
    ctx.lineTo(pad, h - pad)
    ctx.lineTo(w - pad, h - pad)
    ctx.stroke()

    const series = dailyData.map((d) => d.count || 0)
    const max = Math.max(1, ...series)

    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 3
    ctx.beginPath()
    series.forEach((v, i) => {
      const x = pad + (i / Math.max(1, series.length - 1)) * innerW
      const y = h - pad - (v / max) * innerH
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()

    series.forEach((v, i) => {
      const x = pad + (i / Math.max(1, series.length - 1)) * innerW
      const y = h - pad - (v / max) * innerH
      ctx.fillStyle = '#2563eb'
      ctx.beginPath()
      ctx.arc(x, y, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      ctx.stroke()
    })

    ctx.fillStyle = mutedColor
    ctx.font = '12px system-ui'
    series.forEach((_, i) => {
      const x = pad + (i / Math.max(1, series.length - 1)) * innerW
      ctx.fillText(`D${i + 1}`, x - 8, h - pad + 18)
    })
  }, [dailyData, borderColor, mutedColor])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ok':
      case 'accepted':
        return { label: 'Accepted', color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' }
      case 'declined':
        return { label: 'Declined', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' }
      case 'pend':
      case 'pending':
        return { label: 'Pending', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' }
      default:
        return { label: 'New', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.15)' }
    }
  }

  if (loading) {
    return (
      <Box
        sx={{
          bgcolor: bgColor,
          color: textColor,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
          gap: '16px',
        }}
      >
        <CircularProgress size={50} thickness={4} sx={{ color: '#2563eb' }} />
        <Box sx={{ fontSize: '18px', fontWeight: 700 }}>Loading Dental Laboratory Data...</Box>
      </Box>
    )
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      {/* Dynamic Header */}
      <DashboardHeader
        subtitle="Overview of lab activities, job orders, and real-time statistics"
        stats={[
          { label: 'Total Cases', value: kpis.total, color: '#38bdf8' },
          { label: 'Accepted', value: kpis.accepted, color: '#10b981' },
          { label: 'Pending', value: kpis.pending, color: '#f59e0b' },
          { label: 'Declined', value: kpis.declined, color: '#ef4444' },
        ]}
      />

      {error && (
        <Alert severity="warning" sx={{ mb: 3, fontSize: '15px', fontWeight: 600 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Elderly-Friendly Quick Action Cards */}
      <Box sx={{ marginBottom: '28px' }}>
        <Box
          sx={{
            fontSize: '14px',
            fontWeight: 800,
            color: mutedColor,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '12px',
          }}
        >
          QUICK ACTIONS (CLICK TO NAVIGATE)
        </Box>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: '16px',
          }}
        >
          {/* Action 1: In-Cases */}
          <Box
            onClick={() => navigate('/in')}
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderTop: '6px solid #2563eb',
              borderRadius: '14px',
              padding: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: '#2563eb',
                boxShadow: '0 8px 20px rgba(37,99,235,0.2)',
              },
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '12px',
                bgcolor: 'rgba(37,99,235,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563eb',
                flexShrink: 0,
              }}
            >
              <Inbox size={28} />
            </Box>
            <Box>
              <Box sx={{ fontSize: '18px', fontWeight: 800, color: textColor }}>+ New Job Order</Box>
              <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                Intake new case orders
              </Box>
            </Box>
          </Box>

          {/* Action 2: Out-Cases */}
          <Box
            onClick={() => navigate('/out')}
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderTop: '6px solid #8b5cf6',
              borderRadius: '14px',
              padding: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: '#8b5cf6',
                boxShadow: '0 8px 20px rgba(139,92,246,0.2)',
              },
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '12px',
                bgcolor: 'rgba(139,92,246,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#8b5cf6',
                flexShrink: 0,
              }}
            >
              <Send size={28} />
            </Box>
            <Box>
              <Box sx={{ fontSize: '18px', fontWeight: 800, color: textColor }}>Dentist Directory</Box>
              <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                Manage clinics & clients
              </Box>
            </Box>
          </Box>

          {/* Action 3: Price List */}
          <Box
            onClick={() => navigate('/prices')}
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderTop: '6px solid #10b981',
              borderRadius: '14px',
              padding: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: '#10b981',
                boxShadow: '0 8px 20px rgba(16,185,129,0.2)',
              },
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '12px',
                bgcolor: 'rgba(16,185,129,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10b981',
                flexShrink: 0,
              }}
            >
              <FileText size={28} />
            </Box>
            <Box>
              <Box sx={{ fontSize: '18px', fontWeight: 800, color: textColor }}>Price Catalog</Box>
              <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                View laboratory fees
              </Box>
            </Box>
          </Box>

          {/* Action 4: Due Dates */}
          <Box
            onClick={() => navigate('/due')}
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderTop: '6px solid #f59e0b',
              borderRadius: '14px',
              padding: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: '#f59e0b',
                boxShadow: '0 8px 20px rgba(245,158,11,0.2)',
              },
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '12px',
                bgcolor: 'rgba(245,158,11,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#f59e0b',
                flexShrink: 0,
              }}
            >
              <Calendar size={28} />
            </Box>
            <Box>
              <Box sx={{ fontSize: '18px', fontWeight: 800, color: textColor }}>Due Date Tracker</Box>
              <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                Check deliveries today
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Main Grid: Updates on Left, Charts & Notifications on Right */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 0.8fr' }, gap: '24px' }}>
        {/* Left Column: Live Case Updates */}
        <Box>
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                padding: '18px 22px',
                borderBottom: `2px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <Box>
                <Box sx={{ fontSize: '18px', fontWeight: 800, color: textColor }}>
                  Live Case Activity
                </Box>
                <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                  Real-time job order status updates from database
                </Box>
              </Box>

              {/* Big Refresh Button with Instant Feedback */}
              <button
                onClick={() => fetchDashboardData(true)}
                disabled={isRefreshing}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 18px',
                  borderRadius: '10px',
                  border: `2px solid ${borderColor}`,
                  background: isRefreshing ? '#2563eb' : panel2Color,
                  color: isRefreshing ? '#fff' : textColor,
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: isRefreshing ? 'wait' : 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <RotateCw size={16} className={isRefreshing ? 'spin-icon' : ''} />
                <span>{isRefreshing ? 'Refreshing...' : '↻ Refresh Data'}</span>
              </button>
            </Box>

            {/* Updates List */}
            <Box sx={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {updates.length === 0 ? (
                <Box sx={{ padding: '30px', textAlign: 'center', color: mutedColor }}>
                  <Box sx={{ fontSize: '16px', fontWeight: 600 }}>No recent updates recorded yet.</Box>
                </Box>
              ) : (
                updates.map((update, idx) => {
                  const badge = getStatusBadge(update.status)
                  return (
                    <Box
                      key={idx}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: '44px 1fr auto',
                        gap: '16px',
                        alignItems: 'center',
                        padding: '14px 18px',
                        border: `2px solid ${borderColor}`,
                        borderRadius: '12px',
                        bgcolor: panel2Color,
                        transition: 'all 0.15s ease',
                        '&:hover': {
                          borderColor: '#2563eb',
                          bgcolor: darkMode ? '#1e293b' : '#f8fafc',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: '10px',
                          bgcolor: badge.bg,
                          color: badge.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '14px',
                        }}
                      >
                        {update.case_id ? String(update.case_id).substring(0, 3).toUpperCase() : 'ORD'}
                      </Box>
                      <Box>
                        <Box sx={{ fontSize: '15px', fontWeight: 700, color: textColor }}>
                          {update.message}
                        </Box>
                        <Box sx={{ fontSize: '13px', color: mutedColor, marginTop: '2px' }}>
                          {new Date(update.created_at).toLocaleString()}
                        </Box>
                      </Box>
                      <Box
                        sx={{
                          padding: '6px 14px',
                          fontSize: '13px',
                          fontWeight: 800,
                          borderRadius: '999px',
                          bgcolor: badge.bg,
                          color: badge.color,
                          border: `1.5px solid ${badge.color}`,
                        }}
                      >
                        {badge.label}
                      </Box>
                    </Box>
                  )
                })
              )}
            </Box>
          </Box>
        </Box>

        {/* Right Column: Visual Charts & Notifications */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Charts Card */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '20px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <Box sx={{ fontSize: '18px', fontWeight: 800, color: textColor, marginBottom: '16px' }}>
              Case Status Breakdown
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <Box>
                <Box sx={{ fontSize: '13px', fontWeight: 700, color: mutedColor, marginBottom: '8px' }}>
                  Proportions
                </Box>
                <canvas ref={pieCanvasRef} style={{ width: '100%', height: '150px' }} />
              </Box>
              <Box>
                <Box sx={{ fontSize: '13px', fontWeight: 700, color: mutedColor, marginBottom: '8px' }}>
                  10-Day Trend
                </Box>
                <canvas ref={lineCanvasRef} style={{ width: '100%', height: '150px' }} />
              </Box>
            </Box>
          </Box>

          {/* Notifications Card */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <Box sx={{ padding: '18px 20px', borderBottom: `2px solid ${borderColor}` }}>
              <Box sx={{ fontSize: '18px', fontWeight: 800, color: textColor, marginBottom: '12px' }}>
                System Notifications
              </Box>
              {/* Large Filter Pills */}
              <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {(['all', 'accepted', 'declined', 'pending'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setFilterStatus(filter)}
                    style={{
                      border: `2px solid ${filterStatus === filter ? '#2563eb' : borderColor}`,
                      padding: '8px 16px',
                      borderRadius: '8px',
                      background: filterStatus === filter ? '#2563eb' : panel2Color,
                      color: filterStatus === filter ? '#fff' : textColor,
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                    }}
                  >
                    {filter}
                  </button>
                ))}
              </Box>
            </Box>

            <Box sx={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filteredNotifications.length === 0 ? (
                <Box sx={{ padding: '24px', textAlign: 'center', color: mutedColor, fontSize: '14px' }}>
                  No notifications for {filterStatus}.
                </Box>
              ) : (
                filteredNotifications.map((notif) => {
                  const badge = getStatusBadge(notif.status)
                  return (
                    <Box
                      key={notif.id}
                      sx={{
                        padding: '12px 16px',
                        border: `1.5px solid ${borderColor}`,
                        borderRadius: '10px',
                        bgcolor: panel2Color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                      }}
                    >
                      <Box sx={{ fontSize: '14px', fontWeight: 600, color: textColor }}>
                        {notif.message}
                      </Box>
                      <Box
                        sx={{
                          padding: '4px 10px',
                          fontSize: '11px',
                          fontWeight: 800,
                          borderRadius: '999px',
                          bgcolor: badge.bg,
                          color: badge.color,
                        }}
                      >
                        {badge.label}
                      </Box>
                    </Box>
                  )
                })
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Success Feedback Snackbar */}
      <Snackbar
        open={!!snackbarMessage}
        autoHideDuration={3500}
        onClose={() => setSnackbarMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ fontSize: '15px', fontWeight: 700 }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default DashboardDB
