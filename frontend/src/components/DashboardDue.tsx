import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import {
  AlertCircle,
  Calendar,
  ClipboardList,
  Search,
  Truck,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Button, Pagination, SkeletonRows, StatusPill, getStatusMeta } from '../shared/ui'
import { clientService, jobOrderService } from '../services'
import { useEventStream } from '../hooks/useEventStream'
import { useDesign, Tone } from '../theme/design'
import { formatShortDate } from '../shared/utils/dateUtils'
import { extractList } from '../shared/utils/apiHelpers'

type UrgencyFilter = 'all' | 'overdue' | 'today' | 'upcoming'
type DueUrgency = 'overdue' | 'today' | 'upcoming'

interface DueItem {
  id: number
  caseType: string
  dentist: string
  code: string
  patient: string
  dueDate: string
  status: string
  urgency: DueUrgency
  deltaDays: number
}

const ITEMS_PER_PAGE = 10
const TERMINAL_STATUSES = new Set(['completed', 'declined', 'cancelled'])
const DISPATCH_READY_STATUSES = new Set(['accepted', 'in-progress'])

const GRID_COLS = {
  xs: '1fr',
  md: '1.15fr 1.25fr 0.95fr 0.95fr 0.85fr auto',
}

const parseTitle = (desc?: string): string => {
  if (!desc) return 'Custom Dental Restoration'
  const first = desc.split('|')[0]?.trim() || ''
  return first.replace(/^Type:\s*/i, '').trim() || 'Custom Dental Restoration'
}

const computeUrgency = (
  dueIso: string,
): { urgency: DueUrgency; deltaDays: number } => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueIso)
  if (Number.isNaN(due.getTime())) return { urgency: 'upcoming', deltaDays: 0 }
  due.setHours(0, 0, 0, 0)
  const diff = Math.round((due.getTime() - today.getTime()) / 86_400_000)
  if (diff < 0) return { urgency: 'overdue', deltaDays: diff }
  if (diff === 0) return { urgency: 'today', deltaDays: 0 }
  return { urgency: 'upcoming', deltaDays: diff }
}

const getUrgencyBadge = (
  urgency: DueUrgency,
): { label: string; tone: Tone } => {
  if (urgency === 'overdue') return { label: 'OVERDUE', tone: 'danger' }
  if (urgency === 'today') return { label: 'DUE TODAY', tone: 'warning' }
  return { label: 'UPCOMING', tone: 'info' }
}

const formatDelta = (deltaDays: number): string => {
  if (deltaDays < 0) return `${Math.abs(deltaDays)}d overdue`
  if (deltaDays === 0) return 'Due today'
  if (deltaDays === 1) return 'Tomorrow'
  return `In ${deltaDays}d`
}

const DashboardDue: React.FC = () => {
  const { c, fonts } = useDesign()
  const navigate = useNavigate()
  const [dueItems, setDueItems] = useState<DueItem[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>('all')
  const [clinicFilter, setClinicFilter] = useState('')
  const [sortBy, setSortBy] = useState<'soonest' | 'latest' | 'id'>('soonest')
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDueItems = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [ordersRes, clientsRes] = await Promise.all([
        jobOrderService.getAll(),
        clientService.getAll().catch(() => []),
      ])
      const ordersList = extractList<any>(ordersRes)
      const clientsList = extractList<any>(clientsRes)
      const clientMap = new Map<number, string>()
      clientsList.forEach((cl) => clientMap.set(cl.clientID, cl.clientName))

      const activeDue = ordersList
        .filter((o) => {
          const st = String(o.jobOrderStatus || '').toLowerCase()
          return Boolean(o.dueDate) && !TERMINAL_STATUSES.has(st)
        })
        .sort(
          (a, b) =>
            new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
        )
        .map((o): DueItem => {
          const dueIso = new Date(o.dueDate).toISOString().split('T')[0]
          const { urgency, deltaDays } = computeUrgency(dueIso)
          return {
            id: Number(o.jobOrderID),
            caseType: parseTitle(o.jobOrderDescription),
            dentist: clientMap.get(o.clientID) || `Client #${o.clientID}`,
            code: `#${o.jobOrderID}`,
            patient: o.patientName || 'Unnamed Patient',
            dueDate: dueIso,
            status: String(o.jobOrderStatus || 'needs-review'),
            urgency,
            deltaDays,
          }
        })

      setDueItems(activeDue)
    } catch {
      setError(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'You are offline. Due dates will refresh when your connection returns.'
          : 'Could not load due dates. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDueItems()
  }, [loadDueItems])

  useEventStream((eventType, data) => {
    if (eventType === 'joborder:updated' && data?.jobOrderID) {
      const nextSt = String(data.jobOrderStatus || '').toLowerCase()
      const targetId = Number(data.jobOrderID)
      if (TERMINAL_STATUSES.has(nextSt)) {
        setDueItems((prev) => prev.filter((item) => item.id !== targetId))
        return
      }
      setDueItems((prev) =>
        prev.map((item) =>
          item.id === targetId ? { ...item, status: nextSt } : item,
        ),
      )
      return
    }
    if (eventType === 'joborder:created') {
      loadDueItems()
    }
  })

  const counts = useMemo(() => {
    let overdue = 0
    let today = 0
    let upcoming = 0
    let week = 0
    dueItems.forEach((item) => {
      if (item.urgency === 'overdue') overdue += 1
      else if (item.urgency === 'today') {
        today += 1
        week += 1
      } else {
        upcoming += 1
        if (item.deltaDays <= 7) week += 1
      }
    })
    return { all: dueItems.length, overdue, today, upcoming, week }
  }, [dueItems])

  const clinicOptions = useMemo(
    () => Array.from(new Set(dueItems.map((i) => i.dentist))).sort((a, b) => a.localeCompare(b)),
    [dueItems]
  )

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const list = dueItems.filter((item) => {
      if (urgencyFilter !== 'all' && item.urgency !== urgencyFilter) {
        return false
      }
      if (clinicFilter && item.dentist !== clinicFilter) {
        return false
      }
      if (!q) return true
      return (
        item.caseType.toLowerCase().includes(q) ||
        item.dentist.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.patient.toLowerCase().includes(q)
      )
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'latest') {
        return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
      }
      if (sortBy === 'id') return b.id - a.id
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    })
  }, [dueItems, searchTerm, urgencyFilter, clinicFilter, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredItems.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredItems, safePage])

  const filterTabs: { key: UrgencyFilter; label: string; count: number }[] = [
    { key: 'all', label: 'All Due', count: counts.all },
    { key: 'overdue', label: 'Overdue', count: counts.overdue },
    { key: 'today', label: 'Due Today', count: counts.today },
    { key: 'upcoming', label: 'Upcoming', count: counts.upcoming },
  ]

  return (
    <Box sx={{ bgcolor: c.bg, color: c.text }}>
      <DashboardHeader
        title="Due Date Monitoring"
        subtitle="Track overdue cases, today's deadlines, and upcoming milestones"
        action={null}
        stats={[
          { label: 'Overdue', value: counts.overdue },
          { label: 'Due Today', value: counts.today },
          { label: 'Due This Week', value: counts.week },
        ]}
      />

      {/* Search & Urgency Filter Bar */}
      <Box
        sx={{
          bgcolor: c.surface,
          border: `1px solid ${c.border}`,
          borderRadius: '16px',
          p: '14px 18px',
          mb: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flex: '1 1 260px',
            maxWidth: '400px',
            bgcolor: c.surfaceAlt,
            border: `1px solid ${c.border}`,
            borderRadius: '10px',
            px: '12px',
            height: 42,
          }}
        >
          <Search size={16} color={c.textMute} aria-hidden />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Search Case #, patient, dentist, or restoration..."
            disabled={isLoading}
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: c.text,
              fontSize: '0.92rem',
              fontFamily: fonts.body,
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            aria-label="Filter due cases by clinic"
            className="hjm-input"
            value={clinicFilter}
            onChange={(e) => {
              setClinicFilter(e.target.value)
              setCurrentPage(1)
            }}
            style={{ width: 'auto', minWidth: 170, height: 40, padding: '0 10px' }}
          >
            <option value="">All Clinics</option>
            {clinicOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort due cases"
            className="hjm-input"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as 'soonest' | 'latest' | 'id')
              setCurrentPage(1)
            }}
            style={{ width: 'auto', minWidth: 170, height: 40, padding: '0 10px' }}
          >
            <option value="soonest">Due Date: Soonest</option>
            <option value="latest">Due Date: Latest</option>
            <option value="id">Case ID: High → Low</option>
          </select>
        </Box>

        <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {filterTabs.map((tab) => {
            const active = urgencyFilter === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setUrgencyFilter(tab.key)
                  setCurrentPage(1)
                }}
                style={{
                  minHeight: 40,
                  padding: '0 14px',
                  borderRadius: '999px',
                  border: `1px solid ${active ? c.primary : c.border}`,
                  backgroundColor: active ? c.primary : c.surfaceAlt,
                  color: active ? c.onPrimary : c.textSoft,
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: fonts.body,
                  transition: 'all 0.15s ease',
                }}
              >
                {tab.label} ({tab.count})
              </button>
            )
          })}
        </Box>
      </Box>

      {error && (
        <Box
          sx={{
            p: '14px 18px',
            mb: '16px',
            bgcolor: c.dangerSoft,
            border: `1px solid ${c.danger}`,
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', color: c.danger }}>
            <AlertCircle size={18} aria-hidden />
            <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>{error}</span>
          </Box>
          <Button variant="danger" size="md" onClick={loadDueItems}>
            Retry
          </Button>
        </Box>
      )}

      {/* Watchlist Table */}
      <Box
        sx={{
          bgcolor: c.surface,
          border: `1px solid ${c.border}`,
          borderRadius: '18px',
          overflow: 'hidden',
          boxShadow: c.shadow,
        }}
      >
        {/* Column Headers (Desktop) */}
        <Box
          sx={{
            display: { xs: 'none', md: 'grid' },
            gridTemplateColumns: GRID_COLS,
            gap: '14px',
            px: '20px',
            py: '12px',
            bgcolor: c.surfaceAlt,
            borderBottom: `1px solid ${c.border}`,
            fontSize: '0.78rem',
            fontWeight: 800,
            color: c.textMute,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          <span>Case</span>
          <span>Clinic &amp; Patient</span>
          <span>Lab Stage</span>
          <span>Due Date</span>
          <span>Urgency</span>
          <span style={{ textAlign: 'right' }}>Action</span>
        </Box>

        {isLoading ? (
          <SkeletonRows count={5} embedded variant="due" />
        ) : paginatedItems.length === 0 ? (
          <Box
            sx={{
              p: '42px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              color: c.textMute,
            }}
          >
            <Calendar size={28} style={{ marginBottom: 8 }} aria-hidden />
            <div
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: c.text,
                marginBottom: 4,
              }}
            >
              No due cases found
            </div>
            <div style={{ fontSize: '0.88rem' }}>
              Active cases with target due dates will appear here automatically.
            </div>
          </Box>
        ) : (
          paginatedItems.map((item) => {
            const stageMeta = getStatusMeta(item.status)
            const urgencyMeta = getUrgencyBadge(item.urgency)
            const readyForDispatch = DISPATCH_READY_STATUSES.has(
              item.status.toLowerCase(),
            )
            const rowBg =
              item.urgency === 'overdue'
                ? c.dangerSoft
                : item.urgency === 'today'
                  ? c.warningSoft
                  : 'transparent'

            return (
              <Box
                key={item.id}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: GRID_COLS,
                  gap: '14px',
                  alignItems: 'center',
                  px: '20px',
                  py: '14px',
                  bgcolor: rowBg,
                  borderBottom: `1px solid ${c.border}`,
                  '&:last-of-type': { borderBottom: 'none' },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Box
                    sx={{
                      fontWeight: 800,
                      color: c.primary,
                      fontSize: '0.92rem',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.code}
                  </Box>
                  <Box
                    sx={{
                      fontWeight: 600,
                      color: c.text,
                      fontSize: '0.92rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.caseType}
                  </Box>
                </Box>

                <Box sx={{ minWidth: 0 }}>
                  <Box
                    sx={{
                      fontWeight: 700,
                      color: c.text,
                      fontSize: '0.9rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.dentist}
                  </Box>
                  <Box
                    sx={{
                      color: c.textSoft,
                      fontSize: '0.84rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Patient: {item.patient}
                  </Box>
                </Box>

                <Box>
                  <StatusPill tone={stageMeta.tone}>{stageMeta.label}</StatusPill>
                </Box>

                <Box>
                  <Box
                    sx={{
                      fontWeight: 700,
                      color: c.text,
                      fontSize: '0.9rem',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatShortDate(item.dueDate, 'N/A')}
                  </Box>
                  <Box
                    sx={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color:
                        item.urgency === 'overdue'
                          ? c.danger
                          : item.urgency === 'today'
                            ? c.warning
                            : c.textMute,
                    }}
                  >
                    {formatDelta(item.deltaDays)}
                  </Box>
                </Box>

                <Box>
                  <StatusPill tone={urgencyMeta.tone}>
                    {urgencyMeta.label}
                  </StatusPill>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: { md: 'flex-end' } }}>
                  <Button
                    variant="secondary"
                    size="md"
                    icon={
                      readyForDispatch ? (
                        <Truck size={15} aria-hidden />
                      ) : (
                        <ClipboardList size={15} aria-hidden />
                      )
                    }
                    onClick={() =>
                      navigate(
                        readyForDispatch
                          ? `/admin/out?caseId=${item.id}`
                          : `/admin/in?caseId=${item.id}`,
                      )
                    }
                  >
                    {readyForDispatch ? 'Dispatch' : 'Review Case'}
                  </Button>
                </Box>
              </Box>
            )
          })
        )}

        {filteredItems.length > 0 && (
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filteredItems.length}
            pageSize={ITEMS_PER_PAGE}
            itemLabel="due cases"
            onPageChange={setCurrentPage}
          />
        )}
      </Box>
    </Box>
  )
}

export default DashboardDue
