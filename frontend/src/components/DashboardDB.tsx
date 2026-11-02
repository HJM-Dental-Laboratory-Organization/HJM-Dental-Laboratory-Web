import React, { useState, useEffect, useRef } from 'react'
import { Box, CircularProgress, Alert } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../shared/components/DashboardHeader'
import { api } from '../services/axiosInstance'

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

interface DashboardStats {
  totalCases: number
  acceptedCount: number
  declinedCount: number
  pendingCount: number
}

const DashboardDB: React.FC = () => {
  const { darkMode } = useTheme()
  const [filterStatus, setFilterStatus] = useState<'all' | 'accepted' | 'declined' | 'pending'>(
    'all',
  )
  const [kpis, setKpis] = useState({ total: 0, accepted: 0, declined: 0, pending: 0 })
  const [updates, setUpdates] = useState<Update[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [dailyData, setDailyData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const pieCanvasRef = useRef<HTMLCanvasElement>(null)
  const lineCanvasRef = useRef<HTMLCanvasElement>(null)

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'
  const tableHeaderBg = darkMode ? '#1d222b' : '#f1f4f9'

  // Fetch dashboard data from API
  useEffect(() => {
    let isMounted = true

    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError(null)

        // 1. Fetch status overview (KPIs)
        try {
          const statusRes = await api.get('/dashboard/status-overview')
          const statusData = statusRes.data?.data?.summary || statusRes.data?.data || {}
          if (isMounted) {
            setKpis({
              total: statusData.totalCases || statusData.totalJobOrders || 0,
              accepted: statusData.accepted || 0,
              declined: statusData.declined || 0,
              pending: statusData.pending || 0,
            })
          }
        } catch (statusErr) {
          // Fallback to /dashboard/stats
          const fallbackRes = await api.get('/dashboard/stats')
          const stats = fallbackRes.data?.data || {}
          const byStatus = stats.jobOrdersByStatus || {}
          const total = stats.totalJobOrders || 0
          const accepted = (byStatus.accepted || 0) + (byStatus.completed || 0)
          const declined = (byStatus.declined || 0) + (byStatus.cancelled || 0)
          if (isMounted) {
            setKpis({
              total,
              accepted,
              declined,
              pending: Math.max(0, total - (accepted + declined)),
            })
          }
        }

        // 2. Fetch recent updates (guarded)
        try {
          const updatesRes = await api.get('/dashboard/current-updates?limit=10')
          if (isMounted) setUpdates(updatesRes.data?.data || [])
        } catch (e) {
          console.warn('Current updates fallback:', e)
        }

        // 3. Fetch notifications (guarded)
        try {
          const notificationsRes = await api.get('/notifications?limit=10')
          if (isMounted) setNotifications(notificationsRes.data?.data || [])
        } catch (e) {
          console.warn('Notifications fallback:', e)
        }

        // 4. Fetch daily stats (guarded)
        try {
          const dailyRes = await api.get('/dashboard/daily-cases?days=10')
          if (isMounted) setDailyData(dailyRes.data?.data?.daily || [])
        } catch (e) {
          console.warn('Daily cases fallback:', e)
        }

        if (isMounted) setLoading(false)
      } catch (err: any) {
        console.error('Error fetching dashboard data:', err)
        if (isMounted) {
          setError('Failed to load some dashboard data. Displaying cached/available overview.')
          setLoading(false)
        }
      }
    }

    fetchDashboardData()
    const interval = setInterval(fetchDashboardData, 30000)
    return () => {
      isMounted = false
      clearInterval(interval)
    }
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
    const r = Math.min(cx, cy) - 10
    const total = kpis.total || 1
    const values = [kpis.accepted, kpis.declined, kpis.pending]
    const colors = ['#39d98a', '#ff4d4f', '#ffb020']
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
    ctx.font = '12px system-ui'
    labels.forEach((lbl, i) => {
      const y = 16 + i * 18
      ctx.fillStyle = colors[i]
      ctx.fillRect(10, y - 10, 10, 10)
      ctx.fillStyle = textColor
      ctx.fillText(`${lbl}: ${values[i]}`, 26, y)
    })
  }, [kpis, darkMode])

  // Draw line chart with real data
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
    const pad = 28
    const innerW = w - pad * 2
    const innerH = h - pad * 2

    ctx.clearRect(0, 0, w, h)

    // Axes
    ctx.strokeStyle = borderColor
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(pad, pad)
    ctx.lineTo(pad, h - pad)
    ctx.lineTo(w - pad, h - pad)
    ctx.stroke()

    // Use real data
    const series = dailyData.map((d) => d.count || 0)
    const max = Math.max(1, ...series)

    // Line with glow effect
    ctx.shadowColor = '#2f7dff'
    ctx.shadowBlur = 12
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
    ctx.strokeStyle = '#4a8bff'
    ctx.lineWidth = 4
    ctx.beginPath()
    series.forEach((v, i) => {
      const x = pad + (i / (series.length - 1)) * innerW
      const y = h - pad - (v / max) * innerH
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.shadowColor = 'transparent'

    // Points with enhanced styling
    series.forEach((v, i) => {
      const x = pad + (i / (series.length - 1)) * innerW
      const y = h - pad - (v / max) * innerH
      // Outer glow
      ctx.fillStyle = '#2f7dff40'
      ctx.beginPath()
      ctx.arc(x, y, 6, 0, Math.PI * 2)
      ctx.fill()
      // Inner point
      ctx.fillStyle = '#5a9fff'
      ctx.beginPath()
      ctx.arc(x, y, 3.5, 0, Math.PI * 2)
      ctx.fill()
    })

    // Labels
    ctx.fillStyle = mutedColor
    ctx.font = '12px system-ui'
    series.forEach((_, i) => {
      const x = pad + (i / (series.length - 1)) * innerW
      ctx.fillText(`D${i + 1}`, x - 8, h - pad + 16)
    })
  }, [dailyData, borderColor, mutedColor])

  const getStatusColor = (status: string) => {
    if (status === 'ok' || status === 'accepted') return '#39d98a'
    if (status === 'declined') return '#ff4d4f'
    if (status === 'pend' || status === 'pending') return '#ffb020'
    return '#2f7dff'
  }

  const getStatusLabel = (status: string) => {
    if (status === 'ok') return 'OK'
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  if (loading) {
    return (
      <Box
        sx={{
          bgcolor: bgColor,
          color: textColor,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      <DashboardHeader
        subtitle="Overview of lab activities, job orders, and real-time statistics"
        stats={[
          { label: 'Total Cases', value: kpis.total },
          { label: 'Accepted', value: kpis.accepted, color: '#39d98a' },
          { label: 'Pending', value: kpis.pending, color: '#ffb020' },
          { label: 'Declined', value: kpis.declined, color: '#ff4d4f' },
        ]}
      />

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: '1.2fr .8fr', gap: '16px' }}>
        {/* Left Column */}
        <Box>
          {/* Current Updates */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                padding: '16px',
                borderBottom: `1px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, letterSpacing: '0.3px' }}>
                Current Updates (Real-time from DB)
              </h3>
              <button
                style={{
                  border: `1px solid ${borderColor}`,
                  padding: '6px 10px',
                  borderRadius: '999px',
                  background: panel2Color,
                  color: textColor,
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                ↻ Refresh
              </button>
            </Box>
            <Box sx={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {updates.map((update, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '32px 1fr auto',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '12px',
                    border: `1px solid ${borderColor}`,
                    borderRadius: '12px',
                    bgcolor: panel2Color,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: darkMode ? '#232a36' : '#f7f9fc',
                      borderColor: '#2f7dff',
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: '#2f7dff22',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '12px',
                      color: '#7ab0ff',
                    }}
                  >
                    {update.case_id ? String(update.case_id).substring(0, 2).toUpperCase() : 'UP'}
                  </Box>
                  <Box>
                    <div>{update.message}</div>
                    <small style={{ color: mutedColor }}>
                      {new Date(update.created_at).toLocaleString()}
                    </small>
                  </Box>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 8px',
                      fontSize: '11px',
                      borderRadius: '999px',
                      border: `1px solid ${borderColor}`,
                      bgcolor: panelColor,
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: getStatusColor(update.status),
                      }}
                    />
                    {getStatusLabel(update.status)}
                  </Box>
                </Box>
              ))}
            </Box>
            <Box
              sx={{
                padding: '12px 16px',
                borderTop: `1px solid ${borderColor}`,
                fontSize: '12px',
                color: mutedColor,
              }}
            >
              <small>Auto-refreshes every 60s</small>
            </Box>
          </Box>

          {/* Notifications */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '16px',
              overflow: 'hidden',
              marginTop: '16px',
            }}
          >
            <Box sx={{ padding: '16px', borderBottom: `1px solid ${borderColor}` }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: '16px',
                  fontWeight: 700,
                  letterSpacing: '0.3px',
                  marginBottom: '12px',
                }}
              >
                Notifications
              </h3>
              <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {(['all', 'accepted', 'declined', 'pending'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setFilterStatus(filter)}
                    style={{
                      border: `1px solid ${borderColor}`,
                      padding: '6px 10px',
                      borderRadius: '999px',
                      background: filterStatus === filter ? '#2f7dff22' : panel2Color,
                      color: textColor,
                      cursor: 'pointer',
                      fontSize: '12px',
                      outline: filterStatus === filter ? `2px solid #2f7dff55` : 'none',
                    }}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </button>
                ))}
              </Box>
            </Box>
            <Box sx={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredNotifications.map((note, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '28px 1fr auto',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '12px',
                    borderRadius: '12px',
                    border: `1px solid ${borderColor}`,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: darkMode ? '#1d222b' : '#f8fafb',
                      borderColor: '#2f7dff',
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: '#ffffff1a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                    }}
                  >
                    {note.case_id ? String(note.case_id).substring(0, 2).toUpperCase() : 'N'}
                  </Box>
                  <Box>
                    <div>{note.message}</div>
                    <small style={{ color: mutedColor }}>Job Order #{note.case_id}</small>
                  </Box>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 8px',
                      fontSize: '11px',
                      borderRadius: '999px',
                      border: `1px solid ${borderColor}`,
                      bgcolor: panelColor,
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: getStatusColor(note.status),
                      }}
                    />
                    {getStatusLabel(note.status)}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* Right Column */}
        <Box>
          {/* KPIs */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
              marginBottom: '16px',
            }}
          >
            {[
              { label: 'Total Cases', value: kpis.total },
              { label: 'Accepted', value: kpis.accepted },
              { label: 'Declined', value: kpis.declined },
            ].map((kpi, idx) => (
              <Box
                key={idx}
                sx={{
                  bgcolor: panel2Color,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '14px',
                  padding: '16px',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#2f7dff',
                    bgcolor: darkMode ? '#1f2530' : '#f7f9fc',
                  },
                }}
              >
                <div style={{ color: mutedColor, fontSize: '12px', fontWeight: 500 }}>
                  {kpi.label}
                </div>
                <div style={{ fontSize: '28px', fontWeight: 700, marginTop: '8px' }}>
                  {kpi.value}
                </div>
              </Box>
            ))}
          </Box>

          {/* Charts */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '16px',
              overflow: 'hidden',
              marginBottom: '16px',
            }}
          >
            <Box sx={{ padding: '16px', borderBottom: `1px solid ${borderColor}` }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, letterSpacing: '0.3px' }}>
                Status Overview
              </h3>
            </Box>
            <Box sx={{ padding: '12px 16px' }}>
              <canvas
                ref={pieCanvasRef}
                style={{
                  width: '100%',
                  height: '260px',
                  display: 'block',
                  backgroundColor: panelColor,
                }}
              />
            </Box>
          </Box>

          <Box
            sx={{
              bgcolor: panelColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ padding: '16px', borderBottom: `1px solid ${borderColor}` }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, letterSpacing: '0.3px' }}>
                Daily Cases
              </h3>
            </Box>
            <Box sx={{ padding: '12px 16px' }}>
              <canvas
                ref={lineCanvasRef}
                style={{
                  width: '100%',
                  height: '260px',
                  display: 'block',
                }}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      <Box sx={{ marginTop: '16px', color: mutedColor, fontSize: '12px', textAlign: 'center' }}>
        © HJM Dental Laboratory · v1.0
      </Box>
    </Box>
  )
}

export default DashboardDB
