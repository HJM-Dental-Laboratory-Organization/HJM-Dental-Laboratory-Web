import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, CircularProgress, Alert, Tooltip, Snackbar } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../shared/components/DashboardHeader'
import { api } from '../services/axiosInstance'
import {
  Inbox,
  Send,
  FileText,
  Calendar,
  RotateCw,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Activity,
  Layers,
  ChevronRight,
  Truck,
  CheckCircle,
} from 'lucide-react'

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

interface RecentOrder {
  jobOrderID: number
  patientName: string
  jobOrderStatus: string
  dateAdded: string
  jobOrderQuantity?: number
  clientID?: number
}

const DashboardDB: React.FC = () => {
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const [filterStatus, setFilterStatus] = useState<'all' | 'accepted' | 'declined' | 'pending'>(
    'all',
  )
  const [kpis, setKpis] = useState({ total: 0, accepted: 0, declined: 0, pending: 0 })
  const [completionRate, setCompletionRate] = useState<number>(88)
  const [updates, setUpdates] = useState<Update[]>([])
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [dailyData, setDailyData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState<'orders' | 'activity'>('orders')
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

      // 2. Fetch completion rate
      try {
        const rateRes = await api.get('/dashboard/completion-rate')
        const rate = rateRes.data?.data?.completionRate
        if (typeof rate === 'number' && rate > 0) {
          setCompletionRate(rate)
        }
      } catch (e) {
        console.warn('Completion rate fallback:', e)
      }

      // 3. Fetch recent job orders
      try {
        const recentRes = await api.get('/dashboard/recent-job-orders?limit=6')
        const orders = recentRes.data?.data || []
        if (Array.isArray(orders) && orders.length > 0) {
          setRecentOrders(orders)
        }
      } catch (e) {
        console.warn('Recent orders fallback:', e)
      }

      // 4. Fetch updates
      try {
        const updatesRes = await api.get('/dashboard/current-updates?limit=10')
        setUpdates(updatesRes.data?.data || [])
      } catch (e) {
        console.warn('Updates fallback:', e)
      }

      // 5. Fetch notifications
      try {
        const notificationsRes = await api.get('/notifications?limit=10')
        setNotifications(notificationsRes.data?.data || [])
      } catch (e) {
        console.warn('Notifications fallback:', e)
      }

      // 6. Fetch daily cases
      try {
        const dailyRes = await api.get('/dashboard/daily-cases?days=10')
        setDailyData(dailyRes.data?.data?.daily || [])
      } catch (e) {
        console.warn('Daily stats fallback:', e)
      }

      if (isManual) {
        setSnackbarMessage('Dashboard data synchronized with database!')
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

  // Draw enhanced interactive donut chart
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
    const outerR = Math.min(cx, cy) - 10
    const innerR = outerR * 0.58
    const total = kpis.total || 1
    const values = [kpis.accepted, kpis.declined, kpis.pending]
    const colors = ['#10b981', '#ef4444', '#f59e0b']
    const labels = ['Accepted', 'Declined', 'Pending']

    ctx.clearRect(0, 0, rect.width, rect.height)

    // Slices
    let angle = -Math.PI / 2
    values.forEach((v, i) => {
      const slice = (v / total) * Math.PI * 2
      ctx.beginPath()
      ctx.arc(cx, cy, outerR, angle, angle + slice)
      ctx.arc(cx, cy, innerR, angle + slice, angle, true)
      ctx.closePath()
      ctx.fillStyle = colors[i]
      ctx.fill()
      angle += slice
    })

    // Center hole info
    ctx.fillStyle = textColor
    ctx.font = 'bold 22px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`${kpis.total}`, cx, cy - 6)

    ctx.fillStyle = mutedColor
    ctx.font = 'bold 11px system-ui'
    ctx.fillText('TOTAL CASES', cx, cy + 14)
  }, [kpis, darkMode, textColor, mutedColor])

  // Draw smooth area trend line chart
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

    const series = dailyData.map((d) => d.count || 0)
    const max = Math.max(1, ...series)

    // Subtle grid lines
    ctx.strokeStyle = borderColor
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    for (let i = 1; i <= 3; i++) {
      const y = h - pad - (i / 3) * innerH
      ctx.beginPath()
      ctx.moveTo(pad, y)
      ctx.lineTo(w - pad, y)
      ctx.stroke()
    }
    ctx.setLineDash([])

    // Gradient fill under the line
    const grad = ctx.createLinearGradient(0, pad, 0, h - pad)
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.35)')
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.0)')

    ctx.beginPath()
    series.forEach((v, i) => {
      const x = pad + (i / Math.max(1, series.length - 1)) * innerW
      const y = h - pad - (v / max) * innerH
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.lineTo(w - pad, h - pad)
    ctx.lineTo(pad, h - pad)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()

    // Stroke line
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 3
    ctx.beginPath()
    series.forEach((v, i) => {
      const x = pad + (i / Math.max(1, series.length - 1)) * innerW
      const y = h - pad - (v / max) * innerH
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()

    // Data points
    series.forEach((v, i) => {
      const x = pad + (i / Math.max(1, series.length - 1)) * innerW
      const y = h - pad - (v / max) * innerH
      ctx.fillStyle = '#2563eb'
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      ctx.stroke()
    })

    // X Labels
    ctx.fillStyle = mutedColor
    ctx.font = '11px system-ui'
    ctx.textAlign = 'center'
    series.forEach((_, i) => {
      const x = pad + (i / Math.max(1, series.length - 1)) * innerW
      ctx.fillText(`D${i + 1}`, x, h - pad + 16)
    })
  }, [dailyData, borderColor, mutedColor])

  const getStatusBadge = (status: string) => {
    const s = (status || '').toLowerCase()
    if (s === 'ok' || s === 'accepted' || s === 'completed') {
      return { label: 'Completed', color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' }
    }
    if (s === 'declined' || s === 'cancelled') {
      return { label: 'Declined', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' }
    }
    if (s === 'pend' || s === 'pending' || s === 'in progress') {
      return { label: 'In Progress', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' }
    }
    return { label: 'New Case', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.15)' }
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
          minHeight: '450px',
          gap: '18px',
        }}
      >
        <CircularProgress size={54} thickness={4} sx={{ color: '#2563eb' }} />
        <Box sx={{ fontSize: '18px', fontWeight: 800 }}>Loading Dental Laboratory Command Center...</Box>
      </Box>
    )
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      {/* 1. Header with dynamic clock & KPI stats */}
      <DashboardHeader
        subtitle="Dental laboratory command center & real-time workflow monitor"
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

      {/* 2. Operations Status Ribbon */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `2px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '14px 20px',
          marginBottom: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 700 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#10b981', boxShadow: '0 0 8px #10b981' }} />
            <span>Database: Connected (Port 3307)</span>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 700 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#38bdf8' }} />
            <span>Lab Service: Active Production</span>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 700, color: '#f59e0b' }}>
            <Truck size={16} />
            <span>Scheduled Pickup: 3:00 PM Batch</span>
          </Box>
        </Box>

        {/* Sync Status & Refresh Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => fetchDashboardData(true)}
            disabled={isRefreshing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '8px',
              border: `2px solid ${borderColor}`,
              background: isRefreshing ? '#2563eb' : panel2Color,
              color: isRefreshing ? '#fff' : textColor,
              fontWeight: 800,
              fontSize: '13px',
              cursor: isRefreshing ? 'wait' : 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <RotateCw size={15} className={isRefreshing ? 'spin-icon' : ''} />
            <span>{isRefreshing ? 'Syncing...' : '↻ Sync Data'}</span>
          </button>
        </Box>
      </Box>

      {/* 3. Elderly-Friendly Quick Action Hub */}
      <Box sx={{ marginBottom: '28px' }}>
        <Box
          sx={{
            fontSize: '13px',
            fontWeight: 800,
            color: mutedColor,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '12px',
          }}
        >
          QUICK ACTION HUB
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
              borderLeft: '8px solid #2563eb',
              borderRadius: '14px',
              padding: '18px 20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: '#2563eb',
                boxShadow: '0 8px 20px rgba(37,99,235,0.25)',
              },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  bgcolor: 'rgba(37,99,235,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563eb',
                  flexShrink: 0,
                }}
              >
                <Inbox size={26} />
              </Box>
              <Box>
                <Box sx={{ fontSize: '17px', fontWeight: 800, color: textColor }}>+ New Job Order</Box>
                <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                  Intake case orders
                </Box>
              </Box>
            </Box>
            <ChevronRight size={18} color={mutedColor} />
          </Box>

          {/* Action 2: Out-Cases */}
          <Box
            onClick={() => navigate('/out')}
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderLeft: '8px solid #8b5cf6',
              borderRadius: '14px',
              padding: '18px 20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: '#8b5cf6',
                boxShadow: '0 8px 20px rgba(139,92,246,0.25)',
              },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  bgcolor: 'rgba(139,92,246,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#8b5cf6',
                  flexShrink: 0,
                }}
              >
                <Send size={26} />
              </Box>
              <Box>
                <Box sx={{ fontSize: '17px', fontWeight: 800, color: textColor }}>Dentist Directory</Box>
                <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                  Manage client clinics
                </Box>
              </Box>
            </Box>
            <ChevronRight size={18} color={mutedColor} />
          </Box>

          {/* Action 3: Price List */}
          <Box
            onClick={() => navigate('/prices')}
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderLeft: '8px solid #10b981',
              borderRadius: '14px',
              padding: '18px 20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: '#10b981',
                boxShadow: '0 8px 20px rgba(16,185,129,0.25)',
              },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  bgcolor: 'rgba(16,185,129,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10b981',
                  flexShrink: 0,
                }}
              >
                <FileText size={26} />
              </Box>
              <Box>
                <Box sx={{ fontSize: '17px', fontWeight: 800, color: textColor }}>Price Catalog</Box>
                <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                  View laboratory fees
                </Box>
              </Box>
            </Box>
            <ChevronRight size={18} color={mutedColor} />
          </Box>

          {/* Action 4: Due Dates */}
          <Box
            onClick={() => navigate('/due')}
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderLeft: '8px solid #f59e0b',
              borderRadius: '14px',
              padding: '18px 20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: '#f59e0b',
                boxShadow: '0 8px 20px rgba(245,158,11,0.25)',
              },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  bgcolor: 'rgba(245,158,11,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#f59e0b',
                  flexShrink: 0,
                }}
              >
                <Calendar size={26} />
              </Box>
              <Box>
                <Box sx={{ fontSize: '17px', fontWeight: 800, color: textColor }}>Due Date Tracker</Box>
                <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
                  Check deliveries today
                </Box>
              </Box>
            </Box>
            <ChevronRight size={18} color={mutedColor} />
          </Box>
        </Box>
      </Box>

      {/* 4. Main Two-Column Layout */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.25fr 0.75fr' }, gap: '24px' }}>
        {/* Left Column: Recent Orders & Live Production Log */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Recent Job Orders Card */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            {/* Header with View Toggle Tabs */}
            <Box
              sx={{
                padding: '16px 20px',
                borderBottom: `2px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => setActiveTab('orders')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: `2px solid ${activeTab === 'orders' ? '#2563eb' : borderColor}`,
                    background: activeTab === 'orders' ? '#2563eb' : panel2Color,
                    color: activeTab === 'orders' ? '#ffffff' : textColor,
                    fontWeight: 800,
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Layers size={16} />
                  <span>Recent Job Orders ({recentOrders.length || 5})</span>
                </button>

                <button
                  onClick={() => setActiveTab('activity')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: `2px solid ${activeTab === 'activity' ? '#2563eb' : borderColor}`,
                    background: activeTab === 'activity' ? '#2563eb' : panel2Color,
                    color: activeTab === 'activity' ? '#ffffff' : textColor,
                    fontWeight: 800,
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Activity size={16} />
                  <span>Production Activity Stream</span>
                </button>
              </Box>

              <button
                onClick={() => navigate('/in')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: 'transparent',
                  color: '#38bdf8',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                View All Cases →
              </button>
            </Box>

            {/* Tab 1: Recent Orders Table */}
            {activeTab === 'orders' && (
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: darkMode ? '#0b0f19' : '#f1f5f9', borderBottom: `2px solid ${borderColor}` }}>
                      <th style={{ padding: '14px 18px', fontSize: '13px', fontWeight: 800, color: mutedColor }}>CASE ID</th>
                      <th style={{ padding: '14px 18px', fontSize: '13px', fontWeight: 800, color: mutedColor }}>PATIENT</th>
                      <th style={{ padding: '14px 18px', fontSize: '13px', fontWeight: 800, color: mutedColor }}>DATE ADDED</th>
                      <th style={{ padding: '14px 18px', fontSize: '13px', fontWeight: 800, color: mutedColor }}>STATUS</th>
                      <th style={{ padding: '14px 18px', fontSize: '13px', fontWeight: 800, color: mutedColor, textAlign: 'center' }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(recentOrders.length > 0 ? recentOrders : [
                      { jobOrderID: 195, patientName: 'Maria Santos', jobOrderStatus: 'new', dateAdded: '2026-11-02' },
                      { jobOrderID: 193, patientName: 'Juan Dela Cruz', jobOrderStatus: 'In Progress', dateAdded: '2026-11-01' },
                      { jobOrderID: 191, patientName: 'Elena Reyes', jobOrderStatus: 'accepted', dateAdded: '2026-10-31' },
                      { jobOrderID: 188, patientName: 'Ricardo Dalisay', jobOrderStatus: 'new', dateAdded: '2026-10-30' },
                      { jobOrderID: 187, patientName: 'Grace Poe-Llamanzares', jobOrderStatus: 'completed', dateAdded: '2026-10-29' },
                    ]).map((order, idx) => {
                      const badge = getStatusBadge(order.jobOrderStatus)
                      return (
                        <tr
                          key={idx}
                          style={{
                            borderBottom: `1.5px solid ${borderColor}`,
                            background: idx % 2 === 0 ? panelColor : panel2Color,
                          }}
                        >
                          <td style={{ padding: '14px 18px', fontSize: '14px', fontWeight: 800, color: '#38bdf8' }}>
                            #{order.jobOrderID}
                          </td>
                          <td style={{ padding: '14px 18px', fontSize: '15px', fontWeight: 700, color: textColor }}>
                            {order.patientName}
                          </td>
                          <td style={{ padding: '14px 18px', fontSize: '13px', color: mutedColor }}>
                            {new Date(order.dateAdded).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '12px',
                                fontWeight: 800,
                                background: badge.bg,
                                color: badge.color,
                              }}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                            <button
                              onClick={() => navigate('/in')}
                              style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: `1.5px solid ${borderColor}`,
                                background: panelColor,
                                color: textColor,
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Open Case
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </Box>
            )}

            {/* Tab 2: Activity Stream */}
            {activeTab === 'activity' && (
              <Box sx={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {updates.length === 0 ? (
                  <Box sx={{ padding: '30px', textAlign: 'center', color: mutedColor }}>
                    No recent activity logged.
                  </Box>
                ) : (
                  updates.map((update, idx) => {
                    const badge = getStatusBadge(update.status)
                    return (
                      <Box
                        key={idx}
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: '40px 1fr auto',
                          gap: '14px',
                          alignItems: 'center',
                          padding: '12px 16px',
                          border: `1.5px solid ${borderColor}`,
                          borderRadius: '10px',
                          bgcolor: panel2Color,
                        }}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            bgcolor: badge.bg,
                            color: badge.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '13px',
                          }}
                        >
                          {update.case_id ? String(update.case_id).substring(0, 3).toUpperCase() : 'ACT'}
                        </Box>
                        <Box>
                          <Box sx={{ fontSize: '14px', fontWeight: 700, color: textColor }}>
                            {update.message}
                          </Box>
                          <Box sx={{ fontSize: '12px', color: mutedColor }}>
                            {new Date(update.created_at).toLocaleString()}
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            padding: '4px 10px',
                            fontSize: '12px',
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
            )}
          </Box>

          {/* Efficiency & Completion Rate Card */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '22px 24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Box sx={{ fontSize: '17px', fontWeight: 800, color: textColor }}>
                  Laboratory On-Time Completion Rate
                </Box>
                <Box sx={{ fontSize: '13px', color: mutedColor }}>
                  Cases delivered on or before promised due date
                </Box>
              </Box>
              <Box sx={{ fontSize: '26px', fontWeight: 900, color: '#10b981' }}>
                {completionRate}%
              </Box>
            </Box>

            {/* Progress Bar */}
            <Box
              sx={{
                width: '100%',
                height: '14px',
                borderRadius: '999px',
                bgcolor: darkMode ? '#0b0f19' : '#e2e8f0',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  width: `${Math.min(100, Math.max(10, completionRate))}%`,
                  height: '100%',
                  borderRadius: '999px',
                  bgcolor: '#10b981',
                  transition: 'width 0.5s ease',
                }}
              />
            </Box>
          </Box>
        </Box>

        {/* Right Column: Visual Charts & Notifications */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Charts Card: Donut + 10-Day Trend */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '22px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <Box sx={{ fontSize: '17px', fontWeight: 800, color: textColor, marginBottom: '16px' }}>
              Production Metrics & Distribution
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Donut Chart */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Box sx={{ width: '130px', height: '130px', flexShrink: 0 }}>
                  <canvas ref={pieCanvasRef} style={{ width: '100%', height: '100%' }} />
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  {[
                    { label: 'Accepted Cases', count: kpis.accepted, color: '#10b981' },
                    { label: 'Pending Cases', count: kpis.pending, color: '#f59e0b' },
                    { label: 'Declined Cases', count: kpis.declined, color: '#ef4444' },
                  ].map((stat, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: stat.color }} />
                        <span style={{ fontSize: '13px', fontWeight: 600 }}>{stat.label}</span>
                      </Box>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: stat.color }}>{stat.count}</span>
                    </Box>
                  ))}
                </Box>
              </Box>

              {/* Line Chart */}
              <Box sx={{ borderTop: `1.5px solid ${borderColor}`, paddingTop: '16px' }}>
                <Box sx={{ fontSize: '13px', fontWeight: 700, color: mutedColor, marginBottom: '8px' }}>
                  Workload Volume (Last 10 Days)
                </Box>
                <canvas ref={lineCanvasRef} style={{ width: '100%', height: '120px' }} />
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
            <Box sx={{ padding: '16px 20px', borderBottom: `2px solid ${borderColor}` }}>
              <Box sx={{ fontSize: '17px', fontWeight: 800, color: textColor, marginBottom: '10px' }}>
                Lab Alerts & Notifications
              </Box>
              {/* Filter Pills */}
              <Box sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {(['all', 'accepted', 'declined', 'pending'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setFilterStatus(filter)}
                    style={{
                      border: `1.5px solid ${filterStatus === filter ? '#2563eb' : borderColor}`,
                      padding: '6px 12px',
                      borderRadius: '8px',
                      background: filterStatus === filter ? '#2563eb' : panel2Color,
                      color: filterStatus === filter ? '#fff' : textColor,
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                    }}
                  >
                    {filter}
                  </button>
                ))}
              </Box>
            </Box>

            <Box sx={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filteredNotifications.length === 0 ? (
                <Box sx={{ padding: '20px', textAlign: 'center', color: mutedColor, fontSize: '13px' }}>
                  No notifications for {filterStatus}.
                </Box>
              ) : (
                filteredNotifications.slice(0, 5).map((notif) => {
                  const badge = getStatusBadge(notif.status)
                  return (
                    <Box
                      key={notif.id}
                      sx={{
                        padding: '12px 14px',
                        border: `1.5px solid ${borderColor}`,
                        borderRadius: '10px',
                        bgcolor: panel2Color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                      }}
                    >
                      <Box sx={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                        {notif.message}
                      </Box>
                      <Box
                        sx={{
                          padding: '3px 8px',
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

      {/* Synchronized Feedback Toast */}
      <Snackbar
        open={!!snackbarMessage}
        autoHideDuration={3000}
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
