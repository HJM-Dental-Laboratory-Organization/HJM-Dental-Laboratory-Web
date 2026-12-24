import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Box } from '@mui/material'
import {
  Search,
  Truck,
  CheckCircle2,
  PackageCheck,
  Calendar,
  ClipboardCheck,
  Printer,
  Send,
  Users,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import PickupMonitoring from './PickupMonitoring'
import { api } from '../services/axiosInstance'
import { clientService } from '../services'
import { useEventStream } from '../hooks/useEventStream'
import { useDesign } from '../theme/design'
import {
  Button,
  Field,
  Modal,
  SkeletonRows,
  StatusPill,
  useToast,
  Pagination,
} from '../shared/ui'
import { JobOrder } from '../types/api'
import { formatShortDate } from '../shared/utils/dateUtils'
import {
  deriveDrNo,
  estimateCaseUnitAndTotal,
  parseOrderSpecs,
  printDeliveryReceipt,
  printRiderRunSheet,
  RiderStop,
} from '../shared/utils/labPrint'

type OutboundFilter = 'all' | 'ready' | 'in-progress' | 'completed'
type LogisticsTab = 'outbound' | 'pickups' | 'riders'

const OUTBOUND_STATUSES = new Set(['accepted', 'in-progress', 'completed'])

const GRID_COLS = {
  xs: '1fr',
  md: '32px 0.95fr 1.1fr 1.25fr 0.8fr 0.95fr 210px',
}

const parseTitle = (desc?: string) => {
  if (!desc) return 'Custom Dental Restoration'
  const first = desc.split('|')[0]?.trim() || ''
  return first.replace(/^Type:\s*/i, '') || 'Custom Dental Restoration'
}

const formatDate = (iso?: string | null) => formatShortDate(iso, 'N/A')

const isCaseSignedOff = (jo: JobOrder) =>
  String(jo.jobOrderStatus || '').toLowerCase() === 'completed' &&
  /\[SIGNED OFF/i.test(String(jo.remarks || ''))

const getOutboundBadge = (jo: JobOrder) => {
  if (isCaseSignedOff(jo)) return { label: 'DELIVERED', tone: 'success' as const }
  const s = String(jo.jobOrderStatus || '').toLowerCase()
  if (s === 'completed') return { label: 'READY TO SHIP', tone: 'info' as const }
  if (s === 'accepted') return { label: 'OUT FOR DELIVERY', tone: 'primary' as const }
  return { label: 'IN PRODUCTION', tone: 'warning' as const }
}

const DashboardOut: React.FC = () => {
  const { c, fonts } = useDesign()
  const { show, toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const activeTab: LogisticsTab =
    tabParam === 'pickups'
      ? 'pickups'
      : tabParam === 'riders'
        ? 'riders'
        : 'outbound'

  const [cases, setCases] = useState<JobOrder[]>([])
  const [allOrders, setAllOrders] = useState<JobOrder[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [pickups, setPickups] = useState<any[]>([])
  const [clientsMap, setClientsMap] = useState<Record<number, string>>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<OutboundFilter>('all')
  const [clinicFilter, setClinicFilter] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'due' | 'clinic'>('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [batchCases, setBatchCases] = useState<JobOrder[]>([])
  const [signOffCase, setSignOffCase] = useState<JobOrder | null>(null)
  const [actionMode, setActionMode] = useState<'dispatch' | 'deliver'>('deliver')
  const [receivedBy, setReceivedBy] = useState('')
  const [courierName, setCourierName] = useState('')
  const [deliveryNotes, setDeliveryNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchOutboundCases = useCallback(async () => {
    try {
      const [ordRes, cliRes, payRes, pickRes] = await Promise.all([
        api.get('/joborders'),
        clientService.getAll().catch(() => null),
        api.get('/payments').catch(() => null),
        api.get('/pickups').catch(() => null),
      ])
      const payload = ordRes.data
      const rows: JobOrder[] = Array.isArray(payload?.value)
        ? payload.value
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
            ? payload
            : []
      setAllOrders(rows)
      const outbound = rows
        .filter((jo) =>
          OUTBOUND_STATUSES.has(String(jo.jobOrderStatus || '').toLowerCase())
        )
        .sort((a, b) => b.jobOrderID - a.jobOrderID)
      setCases(outbound)

      const payData = payRes?.data?.data ?? payRes?.data ?? []
      setPayments(Array.isArray(payData) ? payData : [])

      const pickData = pickRes?.data?.data ?? pickRes?.data ?? []
      setPickups(Array.isArray(pickData) ? pickData : [])

      const cliRows = Array.isArray(cliRes?.data)
        ? cliRes.data
        : Array.isArray(cliRes?.value)
          ? cliRes.value
          : Array.isArray(cliRes)
            ? cliRes
            : []
      const map: Record<number, string> = {}
      cliRows.forEach((cl: any) => {
        if (cl.clientID) map[Number(cl.clientID)] = cl.clientName || `Client #${cl.clientID}`
      })
      setClientsMap(map)
    } catch {
      // Handled by auth interceptor / empty state
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOutboundCases()
  }, [fetchOutboundCases])

  useEventStream(() => {
    fetchOutboundCases()
  })

  const getClinicLabel = useCallback(
    (jo: JobOrder) =>
      jo.clientName ||
      jo.dentistName ||
      clientsMap[Number(jo.clientID)] ||
      `Client #${jo.clientID}`,
    [clientsMap]
  )

  const clinicOptions = useMemo(() => {
    const names = new Set<string>()
    cases.forEach((jo) => names.add(getClinicLabel(jo)))
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [cases, getClinicLabel])

  const filteredCases = useMemo(() => {
    const list = cases.filter((jo) => {
      const status = String(jo.jobOrderStatus || '').toLowerCase()
      const signedOff = isCaseSignedOff(jo)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'ready' && status === 'accepted') ||
        (statusFilter === 'in-progress' &&
          (status === 'in-progress' || (status === 'completed' && !signedOff))) ||
        (statusFilter === 'completed' && signedOff)

      if (!matchesStatus) return false
      if (clinicFilter && getClinicLabel(jo) !== clinicFilter) return false
      if (!searchQuery.trim()) return true

      const q = searchQuery.toLowerCase().trim()
      return (
        String(jo.jobOrderID).includes(q) ||
        (jo.patientName || '').toLowerCase().includes(q) ||
        getClinicLabel(jo).toLowerCase().includes(q) ||
        (jo.jobOrderDescription || '').toLowerCase().includes(q)
      )
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'due') {
        return (
          new Date(a.dueDate || '9999-12-31').getTime() -
          new Date(b.dueDate || '9999-12-31').getTime()
        )
      }
      if (sortBy === 'clinic') {
        return getClinicLabel(a).localeCompare(getClinicLabel(b))
      }
      return b.jobOrderID - a.jobOrderID
    })
  }, [cases, statusFilter, clinicFilter, searchQuery, sortBy, getClinicLabel])

  const isDispatchable = useCallback(
    (jo: JobOrder) =>
      String(jo.jobOrderStatus || '').toLowerCase() === 'completed' &&
      !isCaseSignedOff(jo),
    []
  )

  const dispatchableVisible = useMemo(
    () => filteredCases.filter(isDispatchable),
    [filteredCases, isDispatchable]
  )

  const dueTodayIds = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return dispatchableVisible
      .filter((jo) => String(jo.dueDate || '').slice(0, 10) === today)
      .map((jo) => jo.jobOrderID)
  }, [dispatchableVisible])

  const toggleSelectId = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const openBatchDispatchModal = () => {
    const targets = dispatchableVisible.filter((jo) =>
      selectedIds.has(jo.jobOrderID)
    )
    if (targets.length === 0) return
    setSignOffCase(null)
    setBatchCases(targets)
    setActionMode('dispatch')
    setCourierName('')
    setDeliveryNotes('')
  }

  const pageSize = 8
  const totalPages = Math.max(1, Math.ceil(filteredCases.length / pageSize))
  const paginatedCases = filteredCases.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const openSignOffModal = useCallback(
    (jo: JobOrder, mode: 'dispatch' | 'deliver') => {
      setSignOffCase(jo)
      setActionMode(mode)
      setReceivedBy(mode === 'deliver' ? jo.dentistName || jo.clientName || '' : '')
      setCourierName('')
      setDeliveryNotes('')
    },
    []
  )

  // Auto-open dispatch/sign-off modal when navigated from Due Date Monitoring
  useEffect(() => {
    const rawId = searchParams.get('caseId')
    if (!rawId || cases.length === 0) return
    const targetId = Number(rawId)
    const match = cases.find((jo) => jo.jobOrderID === targetId)
    if (match) {
      const st = String(match.jobOrderStatus || '').toLowerCase()
      openSignOffModal(match, st === 'accepted' ? 'deliver' : 'dispatch')
    }
    const next = new URLSearchParams(searchParams)
    next.delete('caseId')
    setSearchParams(next, { replace: true })
  }, [searchParams, cases, openSignOffModal, setSearchParams])

  const handleConfirmRelease = async () => {
    const targets = batchCases.length > 0 ? batchCases : signOffCase ? [signOffCase] : []
    if (targets.length === 0) return
    if (actionMode === 'deliver' && !receivedBy.trim()) {
      show('Please enter who received the delivery at the clinic.', 'error')
      return
    }
    if (actionMode === 'dispatch' && !courierName.trim()) {
      show('Please enter the assigned rider / courier name.', 'error')
      return
    }

    setSubmitting(true)
    try {
      const stamp = new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
      const logEntry =
        actionMode === 'dispatch'
          ? `[DISPATCHED ${stamp}] Courier: ${courierName.trim()}${
              deliveryNotes.trim() ? ` | Note: ${deliveryNotes.trim()}` : ''
            }`
          : `[SIGNED OFF ${stamp}] Received by: ${receivedBy.trim()}${
              courierName.trim() ? ` | Courier: ${courierName.trim()}` : ''
            }${deliveryNotes.trim() ? ` | Note: ${deliveryNotes.trim()}` : ''}`

      const nextStatus = actionMode === 'dispatch' ? 'accepted' : 'completed'

      await Promise.all(
        targets.map((target) => {
          const mergedRemarks = target.remarks
            ? `${target.remarks} • ${logEntry}`
            : logEntry
          return api.put(`/joborders/${target.jobOrderID}`, {
            jobOrderStatus: nextStatus,
            remarks: mergedRemarks,
            ...(nextStatus === 'completed'
              ? { completionDate: new Date().toISOString() }
              : {}),
          })
        })
      )

      show(
        actionMode === 'dispatch'
          ? targets.length > 1
            ? `${targets.length} cases marked Out for Delivery (${courierName.trim()}).`
            : `Case #${targets[0].jobOrderID} marked Out for Delivery.`
          : `Case #${targets[0].jobOrderID} signed off as Delivered.`,
        'success'
      )
      setSignOffCase(null)
      setBatchCases([])
      setSelectedIds(new Set())
      await fetchOutboundCases()
    } catch {
      show('Failed to update delivery status. Please try again.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const readyCount = cases.filter(
    (jo) => String(jo.jobOrderStatus).toLowerCase() === 'accepted'
  ).length
  const deliveredCount = cases.filter((jo) => isCaseSignedOff(jo)).length

  const handlePrintDr = (jo: JobOrder) => {
    const specs = parseOrderSpecs(jo.jobOrderDescription)
    const { unitPrice, qty, total } = estimateCaseUnitAndTotal(
      jo.jobOrderDescription,
      jo.jobOrderQuantity
    )
    const drNo = deriveDrNo(jo.jobOrderID, jo.remarks)

    const clientCases = allOrders.filter(
      (o) =>
        Number(o.clientID) === Number(jo.clientID) &&
        !['declined', 'cancelled'].includes(
          String(o.jobOrderStatus || '').toLowerCase()
        )
    )
    const orderIds = new Set(clientCases.map((o) => Number(o.jobOrderID)))
    const totalCharges = clientCases.reduce(
      (sum, o) =>
        sum + estimateCaseUnitAndTotal(o.jobOrderDescription, o.jobOrderQuantity).total,
      0
    )
    const totalPaid = payments
      .filter((p) => orderIds.has(Number(p.jobOrderID)))
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
    const overallBalance = Math.max(0, totalCharges - totalPaid)
    const previousBalance = Math.max(0, overallBalance - total)

    const now = new Date()
    printDeliveryReceipt({
      drNo,
      dentist: getClinicLabel(jo),
      address: jo.clinic_name || getClinicLabel(jo),
      remarks: jo.remarks || undefined,
      dateStr: now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: '2-digit',
      }),
      timeStr: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      jobCode: jo.jobOrderID,
      patient: jo.patientName || 'Patient',
      tooth: specs.teeth,
      description: specs.title,
      qty,
      unitPrice,
      amount: total,
      previousBalance,
      overallBalance,
    })
  }

  const riderStops = useMemo<RiderStop[]>(() => {
    const stops: RiderStop[] = []
    cases
      .filter((jo) => String(jo.jobOrderStatus).toLowerCase() === 'accepted')
      .forEach((jo) => {
        const m = String(jo.remarks || '').match(/Courier:\s*([^|•]+)/i)
        const rider = m?.[1]?.trim() || 'Unassigned'
        const { total } = estimateCaseUnitAndTotal(
          jo.jobOrderDescription,
          jo.jobOrderQuantity
        )
        stops.push({
          rider,
          clinic: getClinicLabel(jo),
          kind: 'D',
          refCode: `DR ${deriveDrNo(jo.jobOrderID, jo.remarks)} (#${jo.jobOrderID})`,
          amount: total,
        })
      })
    pickups
      .filter((p) =>
        ['requested', 'rider_assigned', 'in_transit'].includes(
          String(p.status || '').toLowerCase()
        )
      )
      .forEach((p) => {
        stops.push({
          rider: p.riderName?.trim() || 'Unassigned',
          clinic: p.clinicName || `Client #${p.clientID}`,
          kind: 'P',
          refCode: `PU-${p.pickupID}`,
          amount: 0,
        })
      })
    return stops
  }, [cases, pickups, getClinicLabel])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <DashboardHeader
        title="Dispatch & Logistics"
        subtitle="Manage outbound case deliveries, clinic sign-offs, and inbound impression pick-ups"
        action={null}
      />

      {/* Unified Logistics Tabs */}
      <Box
        sx={{
          display: 'inline-flex',
          gap: '8px',
          p: '4px',
          bgcolor: c.surface,
          borderRadius: '12px',
          border: `1px solid ${c.border}`,
          alignSelf: 'flex-start',
        }}
      >
        {[
          { id: 'outbound', label: 'Outbound Deliveries', icon: Send },
          { id: 'pickups', label: 'Inbound Pick-ups', icon: Truck },
          { id: 'riders', label: 'Rider Run Sheet', icon: Users },
        ].map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setSearchParams(
                  tab.id === 'outbound' ? {} : { tab: tab.id }
                )
              }
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                minHeight: '40px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: active ? c.primary : 'transparent',
                color: active ? '#FFFFFF' : c.textSoft,
                fontWeight: active ? 700 : 600,
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </Box>

      {activeTab === 'pickups' ? (
        <PickupMonitoring embedded />
      ) : activeTab === 'riders' ? (
        <Box
          sx={{
            bgcolor: c.surface,
            border: `1px solid ${c.border}`,
            borderRadius: '16px',
            p: '20px',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              mb: '16px',
            }}
          >
            <Box>
              <Box sx={{ fontWeight: 800, fontSize: '1.05rem', color: c.text }}>
                Daily Messenger / Rider Run Sheet
              </Box>
              <Box sx={{ fontSize: '0.84rem', color: c.textMute }}>
                Deliveries (D) and Pick-ups (P) grouped by assigned messenger
              </Box>
            </Box>
            <Button
              variant="primary"
              size="md"
              icon={<Printer size={15} />}
              onClick={() =>
                printRiderRunSheet(
                  new Date().toLocaleDateString(),
                  riderStops
                )
              }
            >
              Print Run Sheet
            </Button>
          </Box>
          {riderStops.length === 0 ? (
            <Box sx={{ py: 4, textAlign: 'center', color: c.textMute }}>
              No active dispatches or pending pick-ups assigned today.
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {riderStops.map((s, idx) => (
                <Box
                  key={`${s.refCode}-${idx}`}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '0.8fr 1.2fr 0.5fr 1fr auto' },
                    gap: '12px',
                    alignItems: 'center',
                    p: '12px 14px',
                    borderRadius: '10px',
                    bgcolor: c.surfaceAlt,
                    border: `1px solid ${c.border}`,
                  }}
                >
                  <Box sx={{ fontWeight: 700, color: c.primary }}>{s.rider}</Box>
                  <Box sx={{ fontWeight: 600, color: c.text }}>{s.clinic}</Box>
                  <StatusPill tone={s.kind === 'D' ? 'primary' : 'warning'}>
                    {s.kind}
                  </StatusPill>
                  <Box sx={{ fontSize: '0.85rem', color: c.textSoft }}>{s.refCode}</Box>
                  <Box sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                    {s.amount > 0 ? `₱${s.amount.toLocaleString()}` : '—'}
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      ) : (
        <>

      {/* Search & Filter Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          p: '16px 20px',
          bgcolor: c.surface,
          borderRadius: '16px',
          border: `1px solid ${c.border}`,
          boxShadow: c.shadow,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '220px' }}>
          <Search size={18} style={{ color: c.textSoft }} />
          <input
            type="text"
            className="hjm-input"
            style={{ border: 'none', background: 'transparent', padding: '6px 0' }}
            placeholder="Search by Case #, patient, dentist, or restoration..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            aria-label="Filter by clinic"
            className="hjm-input"
            value={clinicFilter}
            onChange={(e) => {
              setClinicFilter(e.target.value)
              setCurrentPage(1)
            }}
            style={{ width: 'auto', minWidth: 170, height: 38, padding: '0 10px' }}
          >
            <option value="">All Clinics</option>
            {clinicOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort outbound cases"
            className="hjm-input"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as 'newest' | 'due' | 'clinic')
              setCurrentPage(1)
            }}
            style={{ width: 'auto', minWidth: 155, height: 38, padding: '0 10px' }}
          >
            <option value="newest">Sort: Newest</option>
            <option value="due">Sort: Due Date</option>
            <option value="clinic">Sort: Clinic (A–Z)</option>
          </select>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            overflowX: 'auto',
            maxWidth: '100%',
          }}
        >
          {[
            { id: 'all', label: `All Outbound (${cases.length})` },
            { id: 'ready', label: `Out for Delivery (${readyCount})` },
            { id: 'in-progress', label: 'In Production' },
            { id: 'completed', label: `Delivered (${deliveredCount})` },
          ].map((tab) => {
            const active = statusFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id as OutboundFilter)
                  setCurrentPage(1)
                }}
                style={{
                  padding: '6px 14px',
                  minHeight: '36px',
                  borderRadius: '20px',
                  border: active ? `1px solid ${c.primary}` : `1px solid ${c.border}`,
                  backgroundColor: active ? c.primary : c.surfaceAlt,
                  color: active ? '#FFFFFF' : c.textSoft,
                  fontSize: '0.82rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </Box>
      </Box>

      {/* Batch Dispatch Bar */}
      {(dueTodayIds.length > 0 || selectedIds.size > 0) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            px: '16px',
            py: '10px',
            borderRadius: '12px',
            bgcolor: c.surface,
            border: `1px solid ${selectedIds.size > 0 ? c.primary : c.border}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {dueTodayIds.length > 0 && (
              <Button
                variant="secondary"
                size="md"
                icon={<Calendar size={14} />}
                onClick={() => setSelectedIds(new Set(dueTodayIds))}
              >
                Select Due Today ({dueTodayIds.length})
              </Button>
            )}
            {selectedIds.size > 0 && (
              <Button
                variant="secondary"
                size="md"
                onClick={() => setSelectedIds(new Set())}
              >
                Clear ({selectedIds.size})
              </Button>
            )}
          </Box>
          {selectedIds.size > 0 && (
            <Button
              variant="primary"
              size="md"
              icon={<Truck size={15} />}
              onClick={openBatchDispatchModal}
            >
              Dispatch Selected ({selectedIds.size})
            </Button>
          )}
        </Box>
      )}

      {/* Outbound Table / Responsive Cards */}
      {loading ? (
        <SkeletonRows count={5} variant="dispatch" />
      ) : paginatedCases.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            p: '48px 24px',
            bgcolor: c.surface,
            borderRadius: '16px',
            border: `1px solid ${c.border}`,
          }}
        >
          <PackageCheck size={40} style={{ color: c.textMute, margin: '0 auto 12px' }} />
          <Box sx={{ fontSize: '1rem', fontWeight: 600, color: c.text }}>
            No outbound cases found
          </Box>
          <Box sx={{ fontSize: '0.84rem', color: c.textSoft, mt: '4px' }}>
            Cases marked In-Progress, Accepted, or Completed will appear here for dispatch and sign-off.
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            bgcolor: c.surface,
            border: `1px solid ${c.border}`,
            borderRadius: '16px',
            boxShadow: c.shadow,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              display: { xs: 'none', md: 'grid' },
              gridTemplateColumns: GRID_COLS,
              gap: '16px',
              px: '20px',
              py: '12px',
              bgcolor: c.surfaceAlt,
              borderBottom: `1px solid ${c.border}`,
              fontSize: '0.74rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: c.textMute,
            }}
          >
            <span>
              <input
                type="checkbox"
                aria-label="Select all dispatchable cases on page"
                checked={
                  paginatedCases.some(isDispatchable) &&
                  paginatedCases
                    .filter(isDispatchable)
                    .every((jo) => selectedIds.has(jo.jobOrderID))
                }
                onChange={(e) => {
                  const pageDispatchable = paginatedCases
                    .filter(isDispatchable)
                    .map((jo) => jo.jobOrderID)
                  setSelectedIds((prev) => {
                    const next = new Set(prev)
                    if (e.target.checked) {
                      pageDispatchable.forEach((id) => next.add(id))
                    } else {
                      pageDispatchable.forEach((id) => next.delete(id))
                    }
                    return next
                  })
                }}
                style={{ width: 16, height: 16, cursor: 'pointer' }}
              />
            </span>
            <span>Case & Patient</span>
            <span>Clinic / Dentist</span>
            <span>Restoration & Sign-Off</span>
            <span>Due Date</span>
            <span>Status</span>
            <span style={{ textAlign: 'right' }}>Action</span>
          </Box>

          {paginatedCases.map((jo, idx) => {
            const badge = getOutboundBadge(jo)
            const isCompleted = isCaseSignedOff(jo)
            const isDispatched = String(jo.jobOrderStatus).toLowerCase() === 'accepted'
            const isLast = idx === paginatedCases.length - 1

            return (
              <Box
                key={jo.jobOrderID}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: GRID_COLS,
                  alignItems: { md: 'center' },
                  gap: { xs: '10px', md: '16px' },
                  px: { xs: '16px', md: '20px' },
                  py: { xs: '16px', md: '14px' },
                  borderBottom: isLast ? 'none' : `1px solid ${c.border}`,
                }}
              >
                {/* Batch Dispatch Checkbox */}
                <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
                  {isDispatchable(jo) ? (
                    <input
                      type="checkbox"
                      aria-label={`Select Case #${jo.jobOrderID}`}
                      checked={selectedIds.has(jo.jobOrderID)}
                      onChange={() => toggleSelectId(jo.jobOrderID)}
                      style={{ width: 16, height: 16, cursor: 'pointer' }}
                    />
                  ) : null}
                </Box>

                {/* Case # & Patient */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <Box sx={{ minWidth: 0 }}>
                    <span
                      style={{
                        fontFamily: fonts.display,
                        fontWeight: 700,
                        color: c.primary,
                        marginRight: '8px',
                      }}
                    >
                      #{jo.jobOrderID}
                    </span>
                    <span style={{ fontWeight: 600, color: c.text }}>
                      {jo.patientName || 'Anonymous'}
                    </span>
                  </Box>
                  <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
                    <StatusPill tone={badge.tone}>{badge.label}</StatusPill>
                  </Box>
                </Box>

                {/* Clinic / Dentist */}
                <Box sx={{ fontSize: '0.85rem', color: c.textSoft }}>
                  {getClinicLabel(jo)}
                </Box>

                {/* Restoration + Sign-off note */}
                <Box sx={{ minWidth: 0 }}>
                  <Box
                    sx={{
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      color: c.text,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {parseTitle(jo.jobOrderDescription)}
                  </Box>
                  {jo.remarks && (
                    <Box
                      sx={{
                        fontSize: '0.75rem',
                        color: c.textSoft,
                        mt: '2px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {jo.remarks}
                    </Box>
                  )}
                </Box>

                {/* Due Date */}
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: c.text }}>
                  <Calendar size={14} style={{ color: c.primary }} />
                  <span>{formatDate(jo.dueDate)}</span>
                </Box>

                {/* Desktop Status */}
                <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
                  <StatusPill tone={badge.tone}>{badge.label}</StatusPill>
                </Box>

                {/* Action */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
                  <Button
                    variant="secondary"
                    size="md"
                    icon={<Printer size={15} />}
                    onClick={() => handlePrintDr(jo)}
                    style={{ minHeight: '44px' }}
                  >
                    DR
                  </Button>
                  {isCompleted ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: c.success,
                        minHeight: '44px',
                      }}
                    >
                      <CheckCircle2 size={15} /> Signed Off
                    </span>
                  ) : isDispatched ? (
                    <Button
                      variant="primary"
                      size="md"
                      icon={<ClipboardCheck size={15} />}
                      onClick={() => openSignOffModal(jo, 'deliver')}
                      style={{ minHeight: '44px' }}
                    >
                      Sign Off
                    </Button>
                  ) : isDispatchable(jo) ? (
                    <Button
                      variant="primary"
                      size="md"
                      icon={<Truck size={15} />}
                      onClick={() => openSignOffModal(jo, 'dispatch')}
                      style={{ minHeight: '44px' }}
                    >
                      Dispatch
                    </Button>
                  ) : null}
                </Box>
              </Box>
            )
          })}
        </Box>
      )}

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </Box>
      )}

      {/* Dispatch / Delivery Sign-off Modal */}
      <Modal
        open={Boolean(signOffCase) || batchCases.length > 0}
        onClose={() => {
          setSignOffCase(null)
          setBatchCases([])
        }}
        title={
          batchCases.length > 0
            ? `Dispatch ${batchCases.length} Selected Case${batchCases.length > 1 ? 's' : ''}`
            : actionMode === 'dispatch'
              ? `Dispatch Case #${signOffCase?.jobOrderID}`
              : `Delivery Sign-Off • Case #${signOffCase?.jobOrderID}`
        }
        subtitle={
          batchCases.length > 0
            ? `Cases: ${batchCases.map((jo) => `#${jo.jobOrderID}`).join(', ')}`
            : signOffCase
              ? `${signOffCase.patientName || 'Patient'} • ${
                  signOffCase.clientName || signOffCase.dentistName || ''
                }`
              : undefined
        }
        footer={
          <>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setSignOffCase(null)
                setBatchCases([])
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="dispatch-signoff-form"
              variant="primary"
              size="md"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : actionMode === 'dispatch'
                  ? 'Confirm Dispatch'
                  : 'Confirm Sign-Off'}
            </Button>
          </>
        }
      >
        <form
          id="dispatch-signoff-form"
          onSubmit={(e) => {
            e.preventDefault()
            handleConfirmRelease()
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          {actionMode === 'deliver' && (
            <Field label="Received By (Clinic Staff / Dentist)" required>
              <input
                type="text"
                className="hjm-input"
                value={receivedBy}
                onChange={(e) => setReceivedBy(e.target.value)}
                placeholder="e.g. Dr. John Doe / Front Desk Ana"
              />
            </Field>
          )}
          <Field
            label="Assigned Courier / Rider"
            required={actionMode === 'dispatch'}
          >
            <input
              type="text"
              className="hjm-input"
              value={courierName}
              onChange={(e) => setCourierName(e.target.value)}
              placeholder="e.g. Kuya Ronald (Motorcycle)"
            />
          </Field>
          <Field label="Release / Delivery Notes (Optional)">
            <textarea
              className="hjm-input"
              rows={2}
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              placeholder="e.g. Left with clinic receptionist, shade guide returned"
            />
          </Field>
        </form>
      </Modal>
        </>
      )}

      {toast}
    </div>
  )
}

export default DashboardOut
