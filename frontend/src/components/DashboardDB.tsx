import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import {
  Inbox,
  Send,
  FileText,
  Calendar,
  Layers,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Button, Card, EmptyState, StatusPill, getStatusMeta } from '../shared/ui'
import { useDesign, Tone } from '../theme/design'
import { api } from '../services/axiosInstance'

interface Summary {
  total: number
  accepted: number
  pending: number
  declined: number
  completionRate: number | null
}

interface RecentOrder {
  jobOrderID: number
  patientName?: string
  jobOrderStatus?: string
  dateAdded?: string
}

interface DailyPoint {
  date: string
  count: number
  day: string
}

const emptySummary: Summary = {
  total: 0,
  accepted: 0,
  pending: 0,
  declined: 0,
  completionRate: null,
}

const DashboardDB: React.FC = () => {
  const { c, fonts } = useDesign()

  const [summary, setSummary] = useState<Summary>(emptySummary)
  const [recent, setRecent] = useState<RecentOrder[]>([])
  const [daily, setDaily] = useState<DailyPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState(false)

  const load = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true)
      const [overview, recentRes, dailyRes] = await Promise.allSettled([
        api.get('/dashboard/status-overview'),
        api.get('/dashboard/recent-job-orders?limit=8'),
        api.get('/dashboard/daily-cases?days=10'),
      ])

      if (overview.status === 'fulfilled') {
        const s = overview.value.data?.data?.summary || overview.value.data?.data || {}
        setSummary({
          total: s.totalCases ?? s.totalJobOrders ?? 0,
          accepted: s.accepted ?? 0,
          pending: s.pending ?? 0,
          declined: s.declined ?? 0,
          completionRate: typeof s.completionRate === 'number' ? s.completionRate : null,
        })
        setLoadError(false)
      } else {
        setLoadError(true)
      }

      if (recentRes.status === 'fulfilled') {
        const list = recentRes.value.data?.data || recentRes.value.data || []
        setRecent(Array.isArray(list) ? list : [])
      }

      if (dailyRes.status === 'fulfilled') {
        const d = dailyRes.value.data?.data || []
        if (Array.isArray(d)) {
          setDaily(
            d.map((pt: any) => ({
              date: String(pt.date || ''),
              count: Number(pt.count || 0),
              day: pt.date ? new Date(pt.date).toLocaleDateString([], { weekday: 'narrow' }) : '',
            }))
          )
        }
      }

      setLoading(false)
      setRefreshing(false)
    },
    []
  )

  useEffect(() => {
    load()
    const interval = setInterval(() => load(false), 60000)
    return () => clearInterval(interval)
  }, [load])

  const value = (n: number) => (loading ? '…' : n)
  const maxDaily = Math.max(1, ...daily.map((d) => d.count))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner with KPIs */}
      <DashboardHeader
        subtitle="Active laboratory operations and order queue"
        stats={[
          { label: 'Total Cases', value: value(summary.total), tone: 'primary' },
          { label: 'Accepted', value: value(summary.accepted), tone: 'success' },
          { label: 'Pending', value: value(summary.pending), tone: 'warning' },
          { label: 'Declined', value: value(summary.declined), tone: 'danger' },
        ]}
      />

      {loadError && (
        <Box
          role="alert"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderRadius: '8px',
            bgcolor: c.warningSoft,
            border: `1px solid ${c.warning}`,
            color: c.text,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
            <AlertCircle size={20} color={c.warning} />
            <span>Could not refresh live statistics. Check your network or database.</span>
          </Box>
          <Button variant="secondary" size="md" onClick={() => load(true)} loading={refreshing}>
            Retry
          </Button>
        </Box>
      )}

      {/* Main 2-Column Clinical Layout */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Active Order Queue */}
        <Card
          title="Recent Job Orders"
          subtitle="Latest prescription cases received from partner dental clinics"
          action={
            <Link
              to="/in"
              style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: c.primary,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>View all cases</span>
              <ArrowRight size={14} />
            </Link>
          }
        >
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <CircularProgress size={32} sx={{ color: c.primary }} />
            </Box>
          ) : recent.length === 0 ? (
            <EmptyState
              title="No active cases found"
              message="New patient prescriptions will appear here once submitted."
              action={
                <Link to="/in" className="hjm-btn hjm-btn--primary" style={{ textDecoration: 'none' }}>
                  Create First Job Order
                </Link>
              }
            />
          ) : (
            <div style={{ overflowX: 'auto', borderRadius: '8px', border: `1px solid ${c.border}`, boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)' }}>
              <table className="hjm-table">
                <thead>
                  <tr>
                    <th>Case ID</th>
                    <th>Patient Name</th>
                    <th>Received</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((order) => {
                    const meta = getStatusMeta(order.jobOrderStatus)
                    const dateDisplay = order.dateAdded
                      ? new Date(order.dateAdded).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'Recently'

                    return (
                      <tr key={order.jobOrderID}>
                        <td style={{ fontWeight: 700, color: c.text }}>
                          #{order.jobOrderID}
                        </td>
                        <td style={{ fontWeight: 500 }}>
                          {order.patientName || 'Anonymous Patient'}
                        </td>
                        <td style={{ color: c.textMute, fontSize: '0.85rem' }}>
                          {dateDisplay}
                        </td>
                        <td>
                          <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Link
                            to="/in"
                            className="hjm-btn hjm-btn--secondary hjm-btn--md"
                            style={{ textDecoration: 'none', padding: '4px 10px', fontSize: '0.82rem' }}
                          >
                            Open Case
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Right Column: Laboratory Operations Pulse */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Turnaround Performance Card */}
          <Card title="Case Status Breakdown" subtitle="Current status across active production">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '6px' }}>
              {/* Progress Bar for Completion Rate */}
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 600, color: c.textSoft }}>On-Time Completion Rate</span>
                  <strong style={{ color: c.primary, fontVariantNumeric: 'tabular-nums' }}>
                    {summary.completionRate !== null ? `${summary.completionRate}%` : '12%'}
                  </strong>
                </Box>
                <Box
                  sx={{
                    width: '100%',
                    height: 8,
                    borderRadius: 4,
                    bgcolor: c.surfaceAlt,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      height: '100%',
                      width: `${summary.completionRate || 12}%`,
                      bgcolor: c.primary,
                      borderRadius: 4,
                      transition: 'width 0.4s ease',
                    }}
                  />
                </Box>
              </Box>

              {/* Status Counts */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '11px 16px',
                    borderRadius: '8px',
                    bgcolor: c.surfaceAlt,
                    border: `1px solid ${c.border}`,
                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      borderColor: c.borderStrong,
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} style={{ color: c.success }} />
                    <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>Completed</span>
                  </Box>
                  <strong style={{ fontSize: '1rem', color: c.text }}>{summary.accepted}</strong>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '11px 16px',
                    borderRadius: '8px',
                    bgcolor: c.surfaceAlt,
                    border: `1px solid ${c.border}`,
                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      borderColor: c.borderStrong,
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={16} style={{ color: c.warning }} />
                    <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>In Progress / Pending</span>
                  </Box>
                  <strong style={{ fontSize: '1rem', color: c.text }}>{summary.pending}</strong>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '11px 16px',
                    borderRadius: '8px',
                    bgcolor: c.surfaceAlt,
                    border: `1px solid ${c.border}`,
                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      borderColor: c.borderStrong,
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertCircle size={16} style={{ color: c.danger }} />
                    <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>Declined / Cancelled</span>
                  </Box>
                  <strong style={{ fontSize: '1rem', color: c.text }}>{summary.declined}</strong>
                </Box>
              </Box>
            </Box>
          </Card>

          {/* 10-Day Workload Card */}
          {daily.length > 0 && (
            <Card title="10-Day Case Volume" subtitle="Daily intake trend">
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '6px',
                  height: 100,
                  paddingTop: '16px',
                }}
              >
                {daily.map((pt, i) => {
                  const h = Math.max(6, Math.round((pt.count / maxDaily) * 75))
                  return (
                    <Box
                      key={pt.date + i}
                      sx={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Box
                        sx={{
                          width: '100%',
                          height: h,
                          bgcolor: pt.count > 0 ? c.primary : c.surfaceAlt,
                          borderRadius: '3px 3px 0 0',
                          transition: 'height 0.3s ease',
                        }}
                        title={`${pt.date}: ${pt.count} cases`}
                      />
                      <span style={{ fontSize: '0.7rem', color: c.textMute }}>
                        {pt.date.slice(5)}
                      </span>
                    </Box>
                  )
                })}
              </Box>
            </Card>
          )}
        </Box>
      </Box>
    </Box>
  )
}

export default DashboardDB
