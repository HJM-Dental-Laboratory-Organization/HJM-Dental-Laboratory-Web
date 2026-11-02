import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import {
  Inbox,
  Send,
  FileText,
  Calendar,
  ChevronRight,
  Layers,
  PieChart,
  BarChart3,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Button, Card, EmptyState, SectionLabel, StatusPill, getStatusMeta, useToast } from '../shared/ui'
import { useDesign, toneColors, Tone } from '../theme/design'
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

const actions: Array<{
  to: string
  title: string
  text: string
  tone: Tone
  icon: React.ElementType
}> = [
  { to: '/in', title: 'Add a new case', text: 'Record a job order from a dentist', tone: 'primary', icon: Inbox },
  { to: '/out', title: 'Dentist directory', text: 'Find or update a clinic', tone: 'info', icon: Send },
  { to: '/prices', title: 'Price list', text: 'Check what each service costs', tone: 'success', icon: FileText },
  { to: '/due', title: 'Due dates', text: 'See what must be delivered soon', tone: 'warning', icon: Calendar },
]

const DashboardDB: React.FC = () => {
  const navigate = useNavigate()
  const { c, fonts } = useDesign()
  const { show, toast } = useToast()

  const [summary, setSummary] = useState<Summary>(emptySummary)
  const [recent, setRecent] = useState<RecentOrder[]>([])
  const [daily, setDaily] = useState<DailyPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const load = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true)
      const [overview, recentRes, dailyRes] = await Promise.allSettled([
        api.get('/dashboard/status-overview'),
        api.get('/dashboard/recent-job-orders?limit=6'),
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
        setLastUpdated(new Date())
      } else {
        setLoadError(true)
      }

      if (recentRes.status === 'fulfilled') {
        const data = recentRes.value.data?.data
        setRecent(Array.isArray(data) ? data : [])
      }
      if (dailyRes.status === 'fulfilled') {
        const data = dailyRes.value.data?.data?.daily
        setDaily(Array.isArray(data) ? data : [])
      }

      setLoading(false)
      setRefreshing(false)

      if (manual) {
        if (overview.status === 'fulfilled') show('Dashboard is up to date.', 'success')
        else show('Could not refresh. Please try again in a moment.', 'error')
      }
    },
    [show],
  )

  useEffect(() => {
    load()
    const interval = setInterval(() => load(false), 60000)
    return () => clearInterval(interval)
  }, [load])

  const value = (n: number) => (loading ? '…' : n)

  /* ---------- Donut chart (SVG, no canvas) ---------- */
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const segments = [
    { label: 'Completed', count: summary.accepted, color: c.success, tone: 'success' as Tone },
    { label: 'In progress', count: summary.pending, color: c.warning, tone: 'warning' as Tone },
    { label: 'Declined', count: summary.declined, color: c.danger, tone: 'danger' as Tone },
  ]
  let offset = 0

  /* ---------- Bar chart ---------- */
  const maxDaily = Math.max(1, ...daily.map((d) => d.count))
  const totalDaily = daily.reduce((sum, d) => sum + d.count, 0)

  return (
    <Box>
      <DashboardHeader
        subtitle="Here is what is happening in the laboratory today."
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
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '24px',
            padding: '18px 22px',
            borderRadius: '18px',
            bgcolor: c.warningSoft,
            border: `2px solid ${c.warning}`,
            color: c.text,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <AlertCircle size={28} color={c.warning} aria-hidden />
            <Box>
              <Box sx={{ fontWeight: 800, fontSize: '1.1rem' }}>We could not load the latest numbers.</Box>
              <Box sx={{ color: c.textSoft }}>
                The figures below may be out of date. Please check your connection and try again.
              </Box>
            </Box>
          </Box>
          <Button variant="secondary" size="md" onClick={() => load(true)} loading={refreshing}>
            Try again
          </Button>
        </Box>
      )}

      {/* ---------- Quick actions ---------- */}
      <Box sx={{ marginBottom: '32px' }}>
        <SectionLabel>What would you like to do?</SectionLabel>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: '16px',
          }}
        >
          {actions.map(({ to, title, text, tone, icon: Icon }) => {
            const t = toneColors(c, tone)
            return (
              <Link key={to} to={to} className="hjm-tile">
                <Box
                  aria-hidden
                  sx={{
                    width: 56,
                    height: 56,
                    flexShrink: 0,
                    borderRadius: '16px',
                    bgcolor: t.bg,
                    color: t.fg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={28} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    component="span"
                    sx={{ display: 'block', fontFamily: fonts.display, fontSize: '1.2rem', fontWeight: 700, lineHeight: 1.2 }}
                  >
                    {title}
                  </Box>
                  <Box component="span" sx={{ display: 'block', color: c.textSoft, fontSize: '0.92rem', marginTop: '2px' }}>
                    {text}
                  </Box>
                </Box>
                <ChevronRight size={22} color={c.textMute} aria-hidden />
              </Link>
            )
          })}
        </Box>
      </Box>

      {/* ---------- Data ---------- */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1.55fr 1fr' },
          gap: '24px',
          alignItems: 'start',
        }}
      >
        <Card
          title="Recent cases"
          subtitle="The newest job orders received"
          icon={<Layers size={22} />}
          padded={false}
          action={
            <Button variant="secondary" size="md" onClick={() => navigate('/in')}>
              Open case entry
            </Button>
          }
        >
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', padding: '56px' }}>
              <CircularProgress aria-label="Loading recent cases" />
            </Box>
          ) : recent.length === 0 ? (
            <EmptyState
              title="No cases yet"
              message="When a new job order is added, it will show up here."
              action={
                <Button onClick={() => navigate('/in')} icon={<Inbox size={20} aria-hidden />}>
                  Add the first case
                </Button>
              }
            />
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <table className="hjm-table">
                <thead>
                  <tr>
                    <th scope="col">Case no.</th>
                    <th scope="col">Patient</th>
                    <th scope="col">Received</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((order) => {
                    const meta = getStatusMeta(order.jobOrderStatus)
                    return (
                      <tr key={order.jobOrderID}>
                        <td style={{ fontWeight: 800, color: c.primary }}>#{order.jobOrderID}</td>
                        <td style={{ fontWeight: 600 }}>{order.patientName || 'Not recorded'}</td>
                        <td style={{ color: c.textSoft }}>
                          {order.dateAdded
                            ? new Date(order.dateAdded).toLocaleDateString([], {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : '—'}
                        </td>
                        <td>
                          <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Box>
          )}
        </Card>

        <Box sx={{ display: 'grid', gap: '24px' }}>
          <Card title="Case status" subtitle="All cases by current stage" icon={<PieChart size={22} />} tone="info">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Box sx={{ position: 'relative', width: 180, height: 180, flexShrink: 0 }}>
                <svg
                  width="180"
                  height="180"
                  viewBox="0 0 180 180"
                  role="img"
                  aria-label={`${summary.total} cases: ${summary.accepted} completed, ${summary.pending} in progress, ${summary.declined} declined`}
                >
                  <circle cx="90" cy="90" r={radius} fill="none" stroke={c.sunken} strokeWidth="26" />
                  {summary.total > 0 &&
                    segments.map((seg) => {
                      const length = (seg.count / summary.total) * circumference
                      const dashOffset = -offset
                      offset += length
                      if (length <= 0) return null
                      return (
                        <circle
                          key={seg.label}
                          cx="90"
                          cy="90"
                          r={radius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="26"
                          strokeDasharray={`${length} ${circumference - length}`}
                          strokeDashoffset={dashOffset}
                          transform="rotate(-90 90 90)"
                        />
                      )
                    })}
                </svg>
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Box sx={{ fontFamily: fonts.display, fontSize: '2.4rem', fontWeight: 700, lineHeight: 1 }}>
                    {summary.total}
                  </Box>
                  <Box sx={{ fontSize: '0.88rem', color: c.textSoft, fontWeight: 700 }}>cases</Box>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gap: '12px', flex: '1 1 160px' }}>
                {segments.map((seg) => (
                  <Box key={seg.label} sx={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem' }}>
                    <Box aria-hidden sx={{ width: 16, height: 16, borderRadius: '5px', bgcolor: seg.color, flexShrink: 0 }} />
                    <Box sx={{ flex: 1, fontWeight: 600 }}>{seg.label}</Box>
                    <Box sx={{ fontWeight: 800 }}>{seg.count}</Box>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box sx={{ marginTop: '22px', paddingTop: '18px', borderTop: `1px solid ${c.border}` }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: '8px' }}>
                <span>Completion rate</span>
                <span>{summary.completionRate === null ? '—' : `${summary.completionRate}%`}</span>
              </Box>
              <Box
                role="progressbar"
                aria-label="Completion rate"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={summary.completionRate ?? 0}
                sx={{ height: 14, borderRadius: 7, bgcolor: c.sunken, overflow: 'hidden' }}
              >
                <Box
                  sx={{
                    width: `${Math.min(100, Math.max(0, summary.completionRate ?? 0))}%`,
                    height: '100%',
                    bgcolor: c.success,
                    borderRadius: 7,
                    transition: 'width 0.5s ease',
                  }}
                />
              </Box>
            </Box>
          </Card>

          <Card title="Cases received" subtitle="New job orders per day, last 10 days" icon={<BarChart3 size={22} />}>
            {daily.length === 0 ? (
              <EmptyState title="No data yet" message="Daily totals will appear here." />
            ) : (
              <Box
                role="img"
                aria-label={`${totalDaily} cases received in the last ${daily.length} days`}
                sx={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: 190 }}
              >
                {daily.map((d) => (
                  <Box
                    key={d.date}
                    sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}
                  >
                    <Box sx={{ fontWeight: 800, fontSize: '0.95rem' }}>{d.count}</Box>
                    <Box
                      sx={{
                        width: '100%',
                        height: `${Math.max(4, (d.count / maxDaily) * 120)}px`,
                        borderRadius: '8px 8px 4px 4px',
                        bgcolor: d.count > 0 ? c.primary : c.sunken,
                      }}
                    />
                    <Box sx={{ fontSize: '0.78rem', color: c.textSoft, fontWeight: 600, lineHeight: 1.1, textAlign: 'center' }}>
                      {d.day}
                      <br />
                      {d.date.slice(8)}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Card>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginTop: '28px',
          color: c.textSoft,
        }}
      >
        <Box>
          {lastUpdated
            ? `Last updated at ${lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. Updates automatically every minute.`
            : 'Waiting for the first update…'}
        </Box>
        <Button
          variant="secondary"
          size="md"
          onClick={() => load(true)}
          loading={refreshing}
          icon={<RefreshCw size={18} aria-hidden />}
        >
          {refreshing ? 'Refreshing…' : 'Refresh now'}
        </Button>
      </Box>

      {toast}
    </Box>
  )
}

export default DashboardDB
