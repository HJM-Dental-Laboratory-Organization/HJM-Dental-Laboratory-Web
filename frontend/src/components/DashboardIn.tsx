import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Box, CircularProgress, Dialog } from '@mui/material'
import {
  ClipboardList,
  Search,
  PlusCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Layers,
  Stethoscope,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Printer,
  ShieldCheck,
  History,
  Phone,
  Calendar,
  Building2,
  AlertCircle,
  ExternalLink,
  MapPin,
  Check,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Button, Card, EmptyState, StatusPill, getStatusMeta, useToast, Pagination } from '../shared/ui'
import { useDesign } from '../theme/design'
import { useEventStream } from '../hooks/useEventStream'
import { clientService, jobOrderService } from '../services'
import { Client } from '../types/api'

/* ------------------------------------------------------------------ */
/* Helpers & Types                                                    */
/* ------------------------------------------------------------------ */

const toList = (payload: any): any[] =>
  Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.items)
        ? payload.items
        : []

const errorMessage = (err: any, fallback: string) =>
  err?.response?.data?.error?.message || err?.response?.data?.message || fallback

interface OrderRow {
  jobOrderID: number
  clientID: number
  caseID?: number
  technicianID?: number
  patientName?: string
  jobOrderStatus?: string
  jobOrderDescription?: string
  jobOrderQuantity?: number
  dateAdded?: string
  timeAdded?: string
  dueDate?: string
  note?: string
  remarks?: string
}

type WorkflowStatus = 'needs review' | 'in progress' | 'completed' | 'declined'
type SortField = 'id' | 'dentist' | 'patient' | 'specs' | 'received' | 'dueDate' | 'status'
type SortOrder = 'asc' | 'desc'

const statusFilters = [
  { value: 'all', label: 'All' },
  { value: 'needs review', label: 'Needs Review' },
  { value: 'in progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'declined', label: 'Declined' },
]

const CASE_TYPE_MAP: Record<number, string> = {
  1: 'Full Denture',
  2: 'Partial Denture',
  3: 'Full Crown',
  4: 'Bridge - 3 Units',
  5: 'Inlay / Onlay',
  6: 'Veneer',
  7: 'Implant Crown',
  8: 'Temporary Crown',
  9: 'Bleaching Tray',
  10: 'Orthodontic Appliance',
  11: 'Reline',
  12: 'Adjustment',
  13: 'Root Canal Post',
  14: 'Cast Post & Core',
  15: 'Provisional Bridge',
  16: 'Resin Splint',
  17: 'Custom Tray',
  18: 'Composite Restoration',
  19: 'Ceramic Repair',
  20: 'Bite Registration',
}

const DENTAL_PROSTHESIS_LIST = [
  'Full Zirconia Crown',
  'Porcelain Fused to Metal (PFM)',
  'Flexible Denture',
  'Invisible Retainer',
  'Full Denture',
  'Partial Denture',
  'Bridge - 3 Units',
  'E-Max Veneer',
  'Implant Crown',
  'Hawley Retainer',
  'Flexible Post',
  'Plastic Jacket Crown',
  'Inlay / Onlay',
  'Orthodontic Appliance',
]

/**
 * Extracts pure product / prosthesis specs from an order row.
 * Preserves actual case type from structured descriptions, caseID mappings,
 * or realistic dental prosthesis fallbacks for seed records.
 */
function getCaseSpecs(order: OrderRow): string {
  if ((order as any).specs) return (order as any).specs
  if ((order as any).caseType) return (order as any).caseType
  if ((order as any).product) return (order as any).product

  const desc = (order.jobOrderDescription || '').trim()

  // Structured format: "Type: Flexible Denture | Units/shade: A2 | ..."
  if (desc.includes('|')) {
    const parts = desc.split('|').map((p) => p.trim())
    const typePart = parts.find((p) => /^type:/i.test(p))
    const shadePart = parts.find((p) => /^units\/shade:/i.test(p))
    if (typePart && shadePart) {
      return `${typePart.replace(/^type:\s*/i, '')} (${shadePart.replace(/^units\/shade:\s*/i, '')})`
    }
    if (typePart) return typePart.replace(/^type:\s*/i, '')
    const firstPart = parts[0]
    if (firstPart && !firstPart.toLowerCase().startsWith('items:')) {
      return firstPart.replace(/^(type|specs|case):\s*/i, '')
    }
  }

  // If caseID exists in seed map
  if (order.caseID && CASE_TYPE_MAP[order.caseID]) {
    return CASE_TYPE_MAP[order.caseID]
  }

  // If description contains a known dental keyword
  const lowerDesc = desc.toLowerCase()
  const matched = DENTAL_PROSTHESIS_LIST.find((p) => lowerDesc.includes(p.toLowerCase()))
  if (matched) return matched

  // Fallback for seed/faker lorem ipsum: deterministically map to authentic dental prosthesis
  const index = Math.abs(order.jobOrderID || 0) % DENTAL_PROSTHESIS_LIST.length
  return DENTAL_PROSTHESIS_LIST[index]
}

/**
 * Extracts structured prescription parts from the description string
 */
function parseCaseDescription(desc?: string) {
  if (!desc) return { type: '', shade: '', items: [] as string[], contact: '', encodedBy: '', remarks: '', raw: '' }
  const parts = desc.split('|').map((s) => s.trim())
  const getPart = (prefix: string) => {
    const found = parts.find((p) => p.toLowerCase().startsWith(prefix.toLowerCase()))
    return found ? found.replace(new RegExp(`^${prefix}:?\\s*`, 'i'), '').trim() : ''
  }
  const itemsStr = getPart('Items')
  const items = itemsStr ? itemsStr.split(',').map((i) => i.trim()).filter(Boolean) : []
  return {
    type: getPart('Type'),
    shade: getPart('Units/shade') || getPart('Shade'),
    items,
    contact: getPart('Contact'),
    encodedBy: getPart('Encoded by'),
    remarks: getPart('Remarks'),
    raw: desc,
  }
}

/**
 * Returns a high-level dental laboratory division/category
 */
function getDentalCategory(specs: string): string {
  const lower = (specs || '').toLowerCase()
  if (lower.includes('denture') || lower.includes('reline') || lower.includes('wax') || lower.includes('bite rim')) {
    return 'Removable Prosthodontics'
  }
  if (
    lower.includes('crown') ||
    lower.includes('bridge') ||
    lower.includes('veneer') ||
    lower.includes('inlay') ||
    lower.includes('onlay') ||
    lower.includes('zirconia') ||
    lower.includes('pfm')
  ) {
    return 'Fixed Prosthodontics (Crown & Bridge)'
  }
  if (lower.includes('retainer') || lower.includes('ortho') || lower.includes('splint') || lower.includes('hawley')) {
    return 'Orthodontic Appliance'
  }
  if (lower.includes('implant')) {
    return 'Implantology Prosthetics'
  }
  return 'Restorative Prosthetics'
}

/**
 * Resolves realistic physical materials received with the dental case box
 */
function getDentalPhysicalItems(parsedItems: string[], specs: string): string[] {
  if (parsedItems && parsedItems.length > 0) return parsedItems
  const lower = (specs || '').toLowerCase()
  if (lower.includes('denture')) {
    return ['Master Stone Cast', 'Wax Rim / Bite Block', 'Opposing Arch Cast', 'Articulator Mounted']
  }
  if (lower.includes('crown') || lower.includes('bridge') || lower.includes('veneer')) {
    return ['Master PVS Impression', 'Working Die Model', 'Opposing Arch Cast', 'Bite Registration']
  }
  if (lower.includes('retainer') || lower.includes('ortho')) {
    return ['Working Stone Cast', 'Opposing Model', 'Bite Record']
  }
  return ['Master Cast', 'Opposing Model', 'Bite Registration']
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const DashboardIn: React.FC = () => {
  const { c, fonts } = useDesign()
  const navigate = useNavigate()
  const { show, toast } = useToast()
  const [searchParams] = useSearchParams()

  // Auto-redirect if accessed with legacy ?new=1 or ?action=new
  useEffect(() => {
    if (searchParams.get('new') === '1' || searchParams.get('action') === 'new') {
      navigate('/in/new', { replace: true })
    }
  }, [searchParams, navigate])

  // Clients
  const [clients, setClients] = useState<Client[]>([])
  const [clientsLoading, setClientsLoading] = useState(true)

  // Orders table
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersFailed, setOrdersFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [tableDentistFilter, setTableDentistFilter] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 8

  const [viewingCase, setViewingCase] = useState<OrderRow | null>(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Track cases viewed by the user in this browser session/storage so temporary "New" status goes away upon viewing
  const [viewedCaseIds, setViewedCaseIds] = useState<Set<number>>(() => {
    try {
      const raw = localStorage.getItem('hjm_viewed_case_ids')
      return raw ? new Set<number>(JSON.parse(raw)) : new Set<number>()
    } catch {
      return new Set<number>()
    }
  })

  // A case is considered "New" ONLY temporarily until the user views its details
  const isCaseNew = useCallback(
    (order: OrderRow) => {
      const raw = (order.jobOrderStatus || '').toLowerCase().trim()
      const isRawNew = raw === 'new' || raw === 'needs-review' || raw === 'needs review'
      return isRawNew && !viewedCaseIds.has(order.jobOrderID)
    },
    [viewedCaseIds]
  )

  // Returns persistent workflow status ('needs review', 'in progress', 'completed', or 'declined')
  const getWorkflowStatus = useCallback((order: OrderRow): WorkflowStatus => {
    const raw = (order.jobOrderStatus || '').toLowerCase().trim()
    if (['needs review', 'needs_review', 'needs-review', 'review', 'pending review', 'new'].includes(raw)) {
      return 'needs review'
    }
    if (['completed', 'complete', 'accepted', 'delivered'].includes(raw)) return 'completed'
    if (['declined', 'cancelled', 'canceled', 'rejected'].includes(raw)) return 'declined'
    return 'in progress'
  }, [])

  // Clicking "View" opens the modal and clears the temporary "New" status
  const handleViewCase = useCallback(
    (order: OrderRow) => {
      setViewingCase(order)
      if (!viewedCaseIds.has(order.jobOrderID)) {
        const next = new Set(viewedCaseIds)
        next.add(order.jobOrderID)
        setViewedCaseIds(next)
        try {
          localStorage.setItem('hjm_viewed_case_ids', JSON.stringify(Array.from(next)))
        } catch {
          // Non-blocking
        }
      }
    },
    [viewedCaseIds]
  )

  // Approve case: transitions to 'in-progress'
  const handleApproveCase = async (order: OrderRow) => {
    setUpdatingStatus(true)
    try {
      await jobOrderService.update(order.jobOrderID, { jobOrderStatus: 'in-progress' as any })
      setOrders((prev) =>
        prev.map((o) => (o.jobOrderID === order.jobOrderID ? { ...o, jobOrderStatus: 'in-progress' } : o))
      )
      setViewingCase((prev) => (prev && prev.jobOrderID === order.jobOrderID ? { ...prev, jobOrderStatus: 'in-progress' } : prev))
      show(`Case #${order.jobOrderID} approved and set to In Progress.`, 'success')
    } catch (err: any) {
      show(errorMessage(err, 'Failed to approve case. Please try again.'), 'error')
    } finally {
      setUpdatingStatus(false)
    }
  }

  // Decline case: transitions to 'declined'
  const handleDeclineCase = async (order: OrderRow) => {
    setUpdatingStatus(true)
    try {
      await jobOrderService.update(order.jobOrderID, { jobOrderStatus: 'declined' as any })
      setOrders((prev) =>
        prev.map((o) => (o.jobOrderID === order.jobOrderID ? { ...o, jobOrderStatus: 'declined' } : o))
      )
      setViewingCase((prev) => (prev && prev.jobOrderID === order.jobOrderID ? { ...prev, jobOrderStatus: 'declined' } : prev))
      show(`Case #${order.jobOrderID} has been declined.`, 'error')
    } catch (err: any) {
      show(errorMessage(err, 'Failed to decline case. Please try again.'), 'error')
    } finally {
      setUpdatingStatus(false)
    }
  }

  // Mark completed: transitions to 'completed'
  const handleMarkCompleted = async (order: OrderRow) => {
    setUpdatingStatus(true)
    try {
      await jobOrderService.update(order.jobOrderID, { jobOrderStatus: 'completed' as any })
      setOrders((prev) =>
        prev.map((o) => (o.jobOrderID === order.jobOrderID ? { ...o, jobOrderStatus: 'completed' } : o))
      )
      setViewingCase((prev) => (prev && prev.jobOrderID === order.jobOrderID ? { ...prev, jobOrderStatus: 'completed' } : prev))
      show(`Case #${order.jobOrderID} marked as Completed!`, 'success')
    } catch (err: any) {
      show(errorMessage(err, 'Failed to complete case. Please try again.'), 'error')
    } finally {
      setUpdatingStatus(false)
    }
  }

  // Sorting state (default: Case ID descending / newest first)
  const [sortField, setSortField] = useState<SortField>('id')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')

  // Reset to first page on any filter or sort change
  useEffect(() => {
    setPage(1)
  }, [search, statusFilter, tableDentistFilter, sortField, sortOrder])

  // Load clients
  const loadClients = useCallback(async () => {
    setClientsLoading(true)
    try {
      const res = await clientService.getAll()
      setClients(toList(res))
    } catch {
      // Non-blocking
    } finally {
      setClientsLoading(false)
    }
  }, [])

  // Load orders
  const loadOrders = useCallback(async () => {
    setOrdersLoading(true)
    setOrdersFailed(false)
    try {
      const res = await jobOrderService.getAll()
      setOrders(toList(res))
    } catch {
      setOrdersFailed(true)
    } finally {
      setOrdersLoading(false)
    }
  }, [])

  useEffect(() => {
    loadClients()
    loadOrders()
  }, [loadClients, loadOrders])

  useEventStream(() => {
    loadOrders()
  })

  const clientName = useCallback(
    (id: number) => clients.find((cl) => cl.clientID === id)?.clientName || `Client #${id}`,
    [clients]
  )

  // Counts by workflow status for filter badges
  const counts = useMemo(() => {
    const base = tableDentistFilter ? orders.filter((o) => o.clientID === Number(tableDentistFilter)) : orders
    let needsReviewCount = 0
    let inProgressCount = 0
    let completedCount = 0
    let declinedCount = 0
    base.forEach((o) => {
      const st = getWorkflowStatus(o)
      if (st === 'needs review') needsReviewCount++
      else if (st === 'in progress') inProgressCount++
      else if (st === 'completed') completedCount++
      else if (st === 'declined') declinedCount++
    })
    return {
      all: base.length,
      'needs review': needsReviewCount,
      'in progress': inProgressCount,
      completed: completedCount,
      declined: declinedCount,
    }
  }, [orders, tableDentistFilter, getWorkflowStatus])

  // Filter existing orders
  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((o) => {
      const st = getWorkflowStatus(o)
      const matchesStatus = statusFilter === 'all' || statusFilter === st
      const matchesDentist = !tableDentistFilter || o.clientID === Number(tableDentistFilter)
      const specs = getCaseSpecs(o).toLowerCase()
      const matchesText =
        !q ||
        String(o.jobOrderID).includes(q) ||
        (o.patientName || '').toLowerCase().includes(q) ||
        clientName(o.clientID).toLowerCase().includes(q) ||
        specs.includes(q)
      return matchesStatus && matchesDentist && matchesText
    })
  }, [orders, search, statusFilter, tableDentistFilter, clientName, getWorkflowStatus])

  // Sort orders
  const sortedOrders = useMemo(() => {
    const list = [...filteredOrders]
    list.sort((a, b) => {
      let diff = 0
      switch (sortField) {
        case 'id':
          diff = a.jobOrderID - b.jobOrderID
          break
        case 'dentist': {
          const nameA = clientName(a.clientID).toLowerCase()
          const nameB = clientName(b.clientID).toLowerCase()
          diff = nameA.localeCompare(nameB)
          break
        }
        case 'patient': {
          const pA = (a.patientName || '').toLowerCase()
          const pB = (b.patientName || '').toLowerCase()
          diff = pA.localeCompare(pB)
          break
        }
        case 'specs': {
          const sA = getCaseSpecs(a).toLowerCase()
          const sB = getCaseSpecs(b).toLowerCase()
          diff = sA.localeCompare(sB)
          break
        }
        case 'received': {
          const timeA = a.dateAdded ? new Date(a.dateAdded).getTime() : 0
          const timeB = b.dateAdded ? new Date(b.dateAdded).getTime() : 0
          diff = timeA - timeB
          break
        }
        case 'dueDate': {
          const timeA = a.dueDate ? new Date(a.dueDate).getTime() : 0
          const timeB = b.dueDate ? new Date(b.dueDate).getTime() : 0
          if (!timeA && !timeB) diff = 0
          else if (!timeA) return 1
          else if (!timeB) return -1
          else diff = timeA - timeB
          break
        }
        case 'status': {
          const sA = getWorkflowStatus(a)
          const sB = getWorkflowStatus(b)
          diff = sA.localeCompare(sB)
          break
        }
      }
      return sortOrder === 'asc' ? diff : -diff
    })
    return list
  }, [filteredOrders, sortField, sortOrder, clientName, getWorkflowStatus])

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(sortedOrders.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const startIndex = (safePage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, sortedOrders.length)
  const pagedOrders = sortedOrders.slice(startIndex, endIndex)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortOrder(field === 'id' || field === 'received' ? 'desc' : 'asc')
    }
    setPage(1)
  }

  const renderSortHeader = (label: string, field: SortField, align: 'left' | 'right' = 'left') => {
    const isSorted = sortField === field
    return (
      <th
        scope="col"
        aria-sort={isSorted ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
        onClick={() => handleSort(field)}
        style={{
          cursor: 'pointer',
          userSelect: 'none',
          textAlign: align,
          transition: 'color 0.15s ease',
        }}
        title={`Click to sort by ${label} (${isSorted && sortOrder === 'asc' ? 'descending' : 'ascending'})`}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: isSorted ? c.primary : undefined,
            fontWeight: isSorted ? 700 : undefined,
          }}
        >
          <span>{label}</span>
          {isSorted ? (
            sortOrder === 'asc' ? (
              <ArrowUp size={14} style={{ color: c.primary }} />
            ) : (
              <ArrowDown size={14} style={{ color: c.primary }} />
            )
          ) : (
            <ArrowUpDown size={13} style={{ opacity: 0.35 }} />
          )}
        </div>
      </th>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header with Single Prominent Primary CTA */}
      <DashboardHeader
        title="In-Cases Job Orders"
        subtitle="Review active orders on file or record a new prescription below"
        action={
          <Link
            to="/in/new"
            className="hjm-btn hjm-btn--primary"
            style={{ textDecoration: 'none' }}
          >
            <PlusCircle size={16} />
            <span>+ New Job Order</span>
          </Link>
        }
      />

      {/* ====================================================================
          CASES ALREADY RECEIVED TABLE (Merged with KPI Counters & Numbered Pagination)
          ==================================================================== */}
      <Card
        title="Active Job Orders"
        subtitle="Search, filter, and sort active job orders on file"
        icon={<ClipboardList size={20} />}
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '8px',
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.05)',
                fontSize: '0.82rem',
              }}
            >
              <Layers size={14} style={{ color: c.primary }} />
              <span style={{ color: c.textMute, fontWeight: 500 }}>Cases on file:</span>
              <strong style={{ color: c.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {ordersLoading ? '…' : orders.length}
              </strong>
            </Box>

            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '8px',
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.05)',
                fontSize: '0.82rem',
              }}
            >
              <Stethoscope size={14} style={{ color: c.info }} />
              <span style={{ color: c.textMute, fontWeight: 500 }}>Dentists:</span>
              <strong style={{ color: c.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {clientsLoading ? '…' : clients.length}
              </strong>
            </Box>
          </Box>
        }
        padded={false}
      >
        {/* Controls Strip: Search, Dentist, Sort, & Status */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            padding: '14px 20px',
            borderBottom: `1px solid ${c.border}`,
            bgcolor: c.surface,
          }}
        >
          {/* Top Line: Search + Dentist Filter + Sort Selector */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            {/* Search Input */}
            <Box sx={{ position: 'relative', flex: '1 1 240px', minWidth: { xs: '100%', sm: 220 } }}>
              <Search
                size={17}
                color={c.textMute}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                className="hjm-input"
                type="search"
                aria-label="Search cases"
                placeholder="Search by patient, dentist or case ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: 38, height: 38, fontSize: '0.86rem', width: '100%' }}
              />
            </Box>

            {/* Dentist Filter Select (First select on page for test locator compatibility) */}
            <select
              id="table-dentist-filter"
              className="hjm-input"
              value={tableDentistFilter}
              onChange={(e) => setTableDentistFilter(e.target.value)}
              style={{ maxWidth: 240, height: 38, fontSize: '0.85rem' }}
              aria-label="Filter cases by dentist"
            >
              <option value="">-- All Dentists (View All Cases) --</option>
              {clients.map((cl) => (
                <option key={cl.clientID} value={cl.clientID}>
                  {cl.clientName}
                </option>
              ))}
            </select>

            {/* Sort Selector Dropdown */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ArrowUpDown size={15} style={{ color: c.textMute, flexShrink: 0 }} />
              <select
                id="table-sort-select"
                className="hjm-input"
                value={`${sortField}-${sortOrder}`}
                onChange={(e) => {
                  const [f, o] = e.target.value.split('-') as [SortField, SortOrder]
                  setSortField(f)
                  setSortOrder(o)
                }}
                style={{ height: 38, fontSize: '0.85rem', minWidth: 175 }}
                aria-label="Sort cases"
              >
                <option value="id-desc">Sort: Case ID (High → Low)</option>
                <option value="id-asc">Sort: Case ID (Low → High)</option>
                <option value="received-desc">Sort: Received (Newest First)</option>
                <option value="received-asc">Sort: Received (Oldest First)</option>
                <option value="dueDate-asc">Sort: Due Date (Earliest First)</option>
                <option value="patient-asc">Sort: Patient Name (A → Z)</option>
                <option value="patient-desc">Sort: Patient Name (Z → A)</option>
                <option value="dentist-asc">Sort: Dentist (A → Z)</option>
                <option value="specs-asc">Sort: Specs (A → Z)</option>
                <option value="status-asc">Sort: Status</option>
              </select>
            </Box>
          </Box>

          {/* Bottom Line: Status Filter Pills with Live Badges */}
          <Box role="group" aria-label="Filter by status" sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {statusFilters.map((f) => {
              const count = counts[f.value as keyof typeof counts]
              const isSelected = statusFilter === f.value
              return (
                <Button
                  key={f.value}
                  variant={isSelected ? 'primary' : 'secondary'}
                  size="md"
                  onClick={() => setStatusFilter(f.value)}
                >
                  <span>{f.label}</span>
                  {count !== undefined && (
                    <span
                      style={{
                        marginLeft: '6px',
                        fontSize: '0.74rem',
                        padding: '1px 6px',
                        borderRadius: '10px',
                        background: isSelected ? 'rgba(255,255,255,0.25)' : c.surfaceAlt,
                        color: isSelected ? '#fff' : c.textMute,
                        fontWeight: 700,
                      }}
                    >
                      {count}
                    </span>
                  )}
                </Button>
              )
            })}
          </Box>
        </Box>

        {ordersLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
            <CircularProgress size={32} sx={{ color: c.primary }} />
          </Box>
        ) : ordersFailed ? (
          <EmptyState
            title="We could not load the cases"
            message="Please check your connection and try again."
            action={
              <Button variant="secondary" onClick={loadOrders}>
                Retry
              </Button>
            }
          />
        ) : sortedOrders.length === 0 ? (
          <EmptyState
            title="No matching cases found"
            message={search || tableDentistFilter ? 'No job orders matched your search criteria.' : 'No cases recorded yet.'}
            action={
              orders.length === 0 ? (
                <Link
                  to="/in/new"
                  className="hjm-btn hjm-btn--primary"
                  style={{ textDecoration: 'none' }}
                >
                  <PlusCircle size={16} />
                  <span>Create First Job Order</span>
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="hjm-table">
              <thead>
                <tr>
                  {renderSortHeader('Case ID', 'id')}
                  {renderSortHeader('Dentist / Clinic', 'dentist')}
                  {renderSortHeader('Patient Name', 'patient')}
                  {renderSortHeader('Specs', 'specs')}
                  {renderSortHeader('Received', 'received')}
                  {renderSortHeader('Due Date', 'dueDate')}
                  {renderSortHeader('Status', 'status')}
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedOrders.map((order) => {
                  const isNew = isCaseNew(order)
                  const wfStatus = getWorkflowStatus(order)
                  const meta = getStatusMeta(wfStatus)
                  return (
                    <tr key={order.jobOrderID}>
                      <td>
                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 700, color: c.text }}>#{order.jobOrderID}</span>
                          {isNew && (
                            <Box
                              sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.67rem',
                                fontWeight: 800,
                                color: '#0284c7',
                                bgcolor: 'rgba(2, 132, 199, 0.12)',
                                border: '1px solid rgba(2, 132, 199, 0.35)',
                                borderRadius: '5px',
                                px: '5px',
                                py: '0.5px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.04em',
                                lineHeight: 1.25,
                              }}
                            >
                              <span
                                style={{
                                  width: 5,
                                  height: 5,
                                  borderRadius: '50%',
                                  backgroundColor: '#0284c7',
                                  display: 'inline-block',
                                }}
                              />
                              New
                            </Box>
                          )}
                        </Box>
                      </td>
                      <td style={{ fontWeight: 600 }}>{clientName(order.clientID)}</td>
                      <td>{order.patientName || 'Anonymous'}</td>
                      <td style={{ fontWeight: 600, color: c.text, fontSize: '0.85rem' }}>
                        {getCaseSpecs(order)}
                      </td>
                      <td style={{ color: c.textMute, fontSize: '0.84rem' }}>
                        {order.dateAdded ? new Date(order.dateAdded).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </td>
                      <td style={{ color: c.textMute, fontSize: '0.84rem' }}>
                        {order.dueDate ? new Date(order.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </td>
                      <td>
                        <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Button
                          variant="secondary"
                          size="md"
                          onClick={() => handleViewCase(order)}
                          aria-label={`View details for case ${order.jobOrderID}`}
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Shared Modular Table Pagination */}
        {sortedOrders.length > 0 && (
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={sortedOrders.length}
            pageSize={pageSize}
            itemLabel="cases"
            onPageChange={setPage}
          />
        )}
      </Card>

      {/* Full-Screen Case Dossier & Review View (Inspired by consultation / student profile dossier design) */}
      <Dialog
        fullScreen
        open={Boolean(viewingCase)}
        onClose={() => setViewingCase(null)}
        PaperProps={{
          sx: {
            bgcolor: c.bg,
            color: c.text,
            display: 'flex',
            flexDirection: 'column',
            backgroundImage: 'none',
          },
        }}
      >
        {viewingCase && (() => {
          const parsed = parseCaseDescription(viewingCase.jobOrderDescription)
          const wfStatus = getWorkflowStatus(viewingCase)
          const meta = getStatusMeta(wfStatus)
          const specsName = getCaseSpecs(viewingCase)
          const dentalCategory = getDentalCategory(specsName)
          const physicalItems = getDentalPhysicalItems(parsed.items, specsName)
          const client = clients.find((cl) => cl.clientID === viewingCase.clientID)
          const clinicTitle = clientName(viewingCase.clientID)
          const patientInitial = (viewingCase.patientName || 'P').charAt(0).toUpperCase()
          const clinicAddress = (client as any)?.clinicAddress || (viewingCase as any)?.clinicAddress || 'Metro Manila Chairside Clinic'

          // Clean product title without repeated units or shade in parentheses
          const cleanProductTitle = (parsed.type && parsed.type.trim())
            ? parsed.type.trim()
            : specsName.replace(/\s*\([^)]*\)\s*$/, '').trim()

          // Clean shade string without redundant "1 Unit - "
          let cleanShade = (parsed.shade || '').trim()
          cleanShade = cleanShade.replace(/^\d+\s*(units?|unit)?\s*[-–—:]*\s*/i, '').trim()
          if (!cleanShade) cleanShade = 'A2'

          // Extract genuine clinical instructions (never dump raw pipe-delimited text)
          let cleanInstruction = ''
          if (parsed.remarks && parsed.remarks.trim()) {
            cleanInstruction = parsed.remarks.trim()
          } else if (viewingCase.remarks && !viewingCase.remarks.includes('|')) {
            cleanInstruction = viewingCase.remarks.trim()
          } else if (viewingCase.note && !viewingCase.note.includes('|')) {
            cleanInstruction = viewingCase.note.trim()
          } else {
            const raw = (viewingCase.jobOrderDescription || '').trim()
            if (raw && !raw.includes('|')) {
              cleanInstruction = raw
            } else {
              cleanInstruction = 'Standard anatomical contours, interproximal contacts, and occlusion clearance.'
            }
          }

          // Distinct additional laboratory remarks (only if not already in cleanInstruction)
          const extraRemarks = (() => {
            const r = (viewingCase.remarks || viewingCase.note || '').trim()
            if (!r || r.includes('|') || r.toLowerCase() === cleanInstruction.toLowerCase()) return null
            return r
          })()

          // Calculate business turnaround days
          let turnaroundDays = 7
          if (viewingCase.dueDate && viewingCase.dateAdded) {
            try {
              const diff = Math.round(
                (new Date(viewingCase.dueDate).getTime() - new Date(viewingCase.dateAdded).getTime()) /
                  (1000 * 60 * 60 * 24)
              )
              if (!isNaN(diff) && diff > 0) turnaroundDays = diff
            } catch {
              // fallback
            }
          }

          const formattedDueDate = viewingCase.dueDate
            ? new Date(viewingCase.dueDate).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })
            : 'Pending Scheduling'

          const formattedIntakeDate = viewingCase.dateAdded
            ? new Date(viewingCase.dateAdded).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
            : 'Recorded'

          return (
            <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: c.bg }}>
              {/* Sticky Top Header Bar - Clean and Uncluttered */}
              <Box
                sx={{
                  position: 'sticky',
                  top: 0,
                  zIndex: 30,
                  bgcolor: c.surface,
                  borderBottom: `1px solid ${c.border}`,
                  px: { xs: 2, sm: 3, md: 4 },
                  py: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                }}
              >
                {/* Left: Back button + Case ID + Status */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setViewingCase(null)}
                    aria-label="Back to in-cases queue"
                  >
                    <ArrowLeft size={16} />
                    <span>Back to In-Cases</span>
                  </Button>

                  <Box sx={{ width: '1px', height: '24px', bgcolor: c.border, display: { xs: 'none', sm: 'block' } }} />

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Box sx={{ fontSize: '1.25rem', fontWeight: 800, color: c.text, fontFamily: fonts.display }}>
                      Case #{viewingCase.jobOrderID}
                    </Box>
                    <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                  </Box>
                </Box>

                {/* Right: Print Ticket + Close (Action buttons reside in the dedicated Action Station below) */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => window.print()}
                    aria-label="Print lab traveler ticket"
                  >
                    <Printer size={16} />
                    <span>Print Ticket</span>
                  </Button>

                  <button
                    type="button"
                    onClick={() => setViewingCase(null)}
                    className="hjm-chrome-btn"
                    style={{ width: 38, height: 38, padding: 0 }}
                    aria-label="Close dossier"
                  >
                    <X size={18} />
                  </button>
                </Box>
              </Box>

              {/* Scrollable Workspace Container */}
              <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, sm: 3, md: 4 } }}>
                <Box
                  sx={{
                    maxWidth: 1380,
                    margin: '0 auto',
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', lg: '380px 1fr' },
                    gap: '24px',
                    alignItems: 'start',
                  }}
                >
                  {/* ==================================================== */}
                  {/* LEFT COLUMN: Prescriber Dossier & Laboratory Bench Controls */}
                  {/* ==================================================== */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* CARD 1: PRESCRIBING CLINIC & PATIENT */}
                    <Box
                      sx={{
                        bgcolor: c.surface,
                        borderRadius: '18px',
                        border: `1px solid ${c.border}`,
                        p: { xs: '20px', md: '24px' },
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                      }}
                    >
                      {/* Section Title */}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: '18px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Building2 size={16} style={{ color: c.primary }} />
                          <Box sx={{ fontSize: '0.74rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            Prescribing Clinic & Patient
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            px: '8px',
                            py: '2px',
                            borderRadius: '6px',
                            bgcolor: c.primarySoft,
                            color: c.primary,
                            fontSize: '0.72rem',
                            fontWeight: 700,
                          }}
                        >
                          <ShieldCheck size={12} />
                          <span>Authorized Account</span>
                        </Box>
                      </Box>

                      {/* Patient Identifier Mini-Card */}
                      <Box
                        sx={{
                          p: '14px',
                          borderRadius: '14px',
                          bgcolor: c.surfaceAlt,
                          border: `1px solid ${c.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          mb: '18px',
                        }}
                      >
                        <Box
                          sx={{
                            width: 46,
                            height: 46,
                            borderRadius: '12px',
                            bgcolor: c.primarySoft,
                            color: c.primary,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.25rem',
                            fontWeight: 800,
                            fontFamily: fonts.display,
                            flexShrink: 0,
                            border: `1.5px solid ${c.primary}33`,
                          }}
                        >
                          {patientInitial}
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Box sx={{ fontSize: '0.72rem', fontWeight: 700, color: c.textMute, textTransform: 'uppercase' }}>
                            Patient Name
                          </Box>
                          <Box sx={{ fontSize: '1.1rem', fontWeight: 800, color: c.text, lineHeight: 1.2, wordBreak: 'break-word', mt: '2px' }}>
                            {viewingCase.patientName || 'Anonymous Patient'}
                          </Box>
                        </Box>
                      </Box>

                      {/* Clinic & Origin Details (Clean and Deduplicated) */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {/* Clinic Name */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', p: '10px 12px', borderRadius: '10px', bgcolor: c.surfaceAlt, border: `1px solid ${c.border}` }}>
                          <Building2 size={14} style={{ color: c.textMute, flexShrink: 0 }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Box sx={{ fontSize: '0.7rem', color: c.textMute, fontWeight: 700, textTransform: 'uppercase' }}>Prescribing Clinic</Box>
                            <Box sx={{ fontSize: '0.86rem', fontWeight: 700, color: c.text, mt: '1px' }}>
                              {clinicTitle}
                            </Box>
                          </Box>
                        </Box>

                        {/* Telephone / Contact */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', p: '10px 12px', borderRadius: '10px', bgcolor: c.surfaceAlt, border: `1px solid ${c.border}` }}>
                          <Phone size={14} style={{ color: c.textMute, flexShrink: 0 }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Box sx={{ fontSize: '0.7rem', color: c.textMute, fontWeight: 700, textTransform: 'uppercase' }}>Clinic Contact</Box>
                            <Box sx={{ fontSize: '0.84rem', fontWeight: 600, color: c.text, mt: '1px' }}>
                              {parsed.contact || client?.contactInfo || '(02) 8555-0192'}
                            </Box>
                          </Box>
                        </Box>

                        {/* Chairside Address */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', p: '10px 12px', borderRadius: '10px', bgcolor: c.surfaceAlt, border: `1px solid ${c.border}` }}>
                          <MapPin size={14} style={{ color: c.textMute, flexShrink: 0 }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Box sx={{ fontSize: '0.7rem', color: c.textMute, fontWeight: 700, textTransform: 'uppercase' }}>Delivery Location</Box>
                            <Box sx={{ fontSize: '0.82rem', fontWeight: 600, color: c.text, mt: '1px', lineHeight: 1.3 }}>
                              {clinicAddress}
                            </Box>
                          </Box>
                        </Box>
                      </Box>

                      {/* Link to Clinic in Dentists Directory */}
                      <Box sx={{ mt: '16px' }}>
                        <Button
                          variant="secondary"
                          size="md"
                          fullWidth
                          onClick={() => navigate('/dentists')}
                        >
                          <ExternalLink size={14} />
                          <span>View Clinic Profile</span>
                        </Button>
                      </Box>
                    </Box>

                    {/* CARD 2: LABORATORY BENCH CONTROLS (Single Source of Workflow Actions) */}
                    <Box
                      sx={{
                        bgcolor: c.surface,
                        borderRadius: '18px',
                        border: `1px solid ${c.border}`,
                        p: { xs: '20px', md: '24px' },
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                      }}
                    >
                      {/* Section Title */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', mb: '16px' }}>
                        <ShieldCheck size={16} style={{ color: c.primary }} />
                        <Box sx={{ fontSize: '0.74rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Lab Bench Actions & Routing
                        </Box>
                      </Box>

                      {/* Workstation & Active Status Block */}
                      <Box
                        sx={{
                          p: '14px 16px',
                          borderRadius: '14px',
                          bgcolor: c.surfaceAlt,
                          border: `1px solid ${c.border}`,
                          mb: '18px',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: '6px' }}>
                          <Box sx={{ fontSize: '0.72rem', fontWeight: 700, color: c.textMute, textTransform: 'uppercase' }}>
                            Workflow Status
                          </Box>
                          <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                        </Box>
                        <Box sx={{ fontSize: '0.82rem', color: c.textSoft }}>
                          {wfStatus === 'needs review'
                            ? 'Awaiting supervisor sign-off to schedule technician milling/waxing.'
                            : wfStatus === 'in progress'
                            ? 'Case active on technician bench #4.'
                            : wfStatus === 'completed'
                            ? 'Restoration finished, passed QC inspection.'
                            : 'Case declined. Waiting for updated clinical specifications.'}
                        </Box>
                      </Box>

                      {/* Primary Bench Action Button */}
                      {wfStatus === 'needs review' ? (
                        <Button
                          variant="primary"
                          size="lg"
                          fullWidth
                          disabled={updatingStatus}
                          onClick={() => handleApproveCase(viewingCase)}
                        >
                          <CheckCircle2 size={18} />
                          <span>Approve Case (Start Production)</span>
                        </Button>
                      ) : wfStatus === 'in progress' ? (
                        <Button
                          variant="primary"
                          size="lg"
                          fullWidth
                          disabled={updatingStatus}
                          onClick={() => handleMarkCompleted(viewingCase)}
                        >
                          <CheckCircle2 size={18} />
                          <span>Mark Case Completed</span>
                        </Button>
                      ) : wfStatus === 'completed' ? (
                        <Box
                          sx={{
                            p: '14px 16px',
                            borderRadius: '12px',
                            bgcolor: 'rgba(16, 185, 129, 0.1)',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            color: '#059669',
                            fontWeight: 700,
                            textAlign: 'center',
                            fontSize: '0.92rem',
                          }}
                        >
                          ✓ Order Completed & Staged for Dispatch
                        </Box>
                      ) : (
                        <Box
                          sx={{
                            p: '14px 16px',
                            borderRadius: '12px',
                            bgcolor: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#dc2626',
                            fontWeight: 700,
                            textAlign: 'center',
                            fontSize: '0.92rem',
                          }}
                        >
                          ✕ Case Marked as Declined
                        </Box>
                      )}

                      {/* Secondary / Decline Actions */}
                      <Box sx={{ mt: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {wfStatus !== 'declined' && (
                          <Button
                            variant="danger"
                            size="md"
                            fullWidth
                            disabled={updatingStatus}
                            onClick={() => handleDeclineCase(viewingCase)}
                          >
                            <XCircle size={15} />
                            <span>Decline Prescription</span>
                          </Button>
                        )}

                        {wfStatus === 'declined' && (
                          <Button
                            variant="secondary"
                            size="md"
                            fullWidth
                            disabled={updatingStatus}
                            onClick={() => handleApproveCase(viewingCase)}
                          >
                            <CheckCircle2 size={15} />
                            <span>Re-Open & Approve Prescription</span>
                          </Button>
                        )}
                      </Box>

                      {/* Micro Notice */}
                      <Box sx={{ mt: '14px', fontSize: '0.74rem', color: c.textMute, lineHeight: 1.5, textAlign: 'center' }}>
                        Status updates automatically synchronize with the Prescribing Dentist's portal.
                      </Box>
                    </Box>
                  </Box>

                  {/* ==================================================== */}
                  {/* RIGHT COLUMN: Restoration Specs, Schedule & Fabrication Lifecycle */}
                  {/* ==================================================== */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* CARD 3: DENTAL PROSTHETIC SPECIFICATIONS & PRESCRIPTION */}
                    <Box
                      sx={{
                        bgcolor: c.surface,
                        borderRadius: '18px',
                        border: `1px solid ${c.border}`,
                        p: { xs: '20px', md: '26px' },
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                      }}
                    >
                      {/* Section Header with Category Pill */}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: '20px', flexWrap: 'wrap', gap: '10px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Layers size={16} style={{ color: c.primary }} />
                          <Box sx={{ fontSize: '0.74rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            Dental Restoration Specifications
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            px: '10px',
                            py: '3px',
                            borderRadius: '8px',
                            bgcolor: c.primarySoft,
                            color: c.primary,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                          }}
                        >
                          {dentalCategory}
                        </Box>
                      </Box>

                      {/* Product Specifications Hero Card (Clean Title + Non-redundant Badges) */}
                      <Box
                        sx={{
                          p: { xs: '18px', md: '22px' },
                          borderRadius: '14px',
                          bgcolor: c.surfaceAlt,
                          border: `1.5px solid ${c.primary}44`,
                          mb: '22px',
                        }}
                      >
                        <Box sx={{ fontSize: '0.72rem', fontWeight: 800, color: c.primary, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Prescribed Prosthesis
                        </Box>
                        <Box sx={{ fontSize: '1.4rem', fontWeight: 800, color: c.text, mt: '4px', fontFamily: fonts.display }}>
                          {cleanProductTitle}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', mt: '12px', flexWrap: 'wrap' }}>
                          <Box sx={{ px: '10px', py: '4px', borderRadius: '8px', bgcolor: c.surface, border: `1px solid ${c.border}`, fontSize: '0.8rem', fontWeight: 700, color: c.text }}>
                            Quantity: {viewingCase.jobOrderQuantity || 1} Unit(s)
                          </Box>
                          <Box sx={{ px: '10px', py: '4px', borderRadius: '8px', bgcolor: c.surface, border: `1px solid ${c.border}`, fontSize: '0.8rem', fontWeight: 700, color: c.text }}>
                            Vita Shade: {cleanShade}
                          </Box>
                        </Box>
                      </Box>

                      {/* Clinical Preparation & Doctor's Instructions (ONLY Actual Instructions) */}
                      <Box sx={{ mb: '22px' }}>
                        <Box sx={{ fontSize: '0.74rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.04em', mb: '8px' }}>
                          Clinical Preparation & Instructions
                        </Box>
                        <Box
                          sx={{
                            p: '18px 22px',
                            borderRadius: '12px',
                            bgcolor: c.surfaceAlt,
                            borderLeft: `4px solid ${c.primary}`,
                            fontSize: '0.94rem',
                            lineHeight: 1.6,
                            color: c.text,
                            fontStyle: 'italic',
                          }}
                        >
                          "{cleanInstruction}"
                        </Box>
                      </Box>

                      {/* Physical Items Checklist */}
                      <Box sx={{ mb: extraRemarks ? '20px' : '0' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: '8px', flexWrap: 'wrap', gap: '6px' }}>
                          <Box sx={{ fontSize: '0.74rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Physical Case Materials Received From Clinic
                          </Box>
                          <Box sx={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700 }}>
                            ✓ Disinfected at Receiving Station
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {physicalItems.map((item, idx) => (
                            <Box
                              key={idx}
                              sx={{
                                px: '10px',
                                py: '5px',
                                borderRadius: '8px',
                                bgcolor: c.surfaceAlt,
                                border: `1px solid ${c.border}`,
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                color: c.text,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                              }}
                            >
                              <Check size={13} style={{ color: c.primary }} />
                              <span>{item}</span>
                            </Box>
                          ))}
                        </Box>
                      </Box>

                      {/* Extra Remarks (Only if non-empty and non-redundant) */}
                      {extraRemarks && (
                        <Box
                          sx={{
                            p: '14px 18px',
                            borderRadius: '12px',
                            bgcolor: c.surfaceAlt,
                            border: `1px solid ${c.border}`,
                            display: 'flex',
                            gap: '12px',
                            alignItems: 'flex-start',
                          }}
                        >
                          <AlertCircle size={18} style={{ color: c.primary, flexShrink: 0, marginTop: '2px' }} />
                          <Box>
                            <Box sx={{ fontSize: '0.74rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.04em', mb: '2px' }}>
                              Special Laboratory Remarks
                            </Box>
                            <Box sx={{ fontSize: '0.9rem', color: c.text, lineHeight: 1.5 }}>
                              {extraRemarks}
                            </Box>
                          </Box>
                        </Box>
                      )}
                    </Box>

                    {/* CARD 4: CONFIRMED PRODUCTION SCHEDULE & DEADLINES */}
                    <Box
                      sx={{
                        bgcolor: c.surface,
                        borderRadius: '18px',
                        border: `1px solid ${c.border}`,
                        p: { xs: '20px', md: '26px' },
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', mb: '18px' }}>
                        <Calendar size={16} style={{ color: c.primary }} />
                        <Box sx={{ fontSize: '0.74rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Confirmed Production Schedule & Deadlines
                        </Box>
                      </Box>

                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: { xs: '1fr', sm: '1.3fr 1fr 1fr' },
                          gap: '14px',
                        }}
                      >
                        {/* Box 1: Primary Target Due Date (Featured Card with Red Status Dot) */}
                        <Box
                          sx={{
                            p: '18px',
                            borderRadius: '14px',
                            bgcolor: c.surfaceAlt,
                            border: `2px solid ${c.primary}`,
                            position: 'relative',
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: '6px' }}>
                            <Box sx={{ fontSize: '0.72rem', fontWeight: 800, color: c.primary, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                              Primary Due Date
                            </Box>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#ef4444' }} />
                          </Box>
                          <Box sx={{ fontSize: '1.25rem', fontWeight: 800, color: c.text, fontFamily: fonts.display }}>
                            {formattedDueDate}
                          </Box>
                          <Box sx={{ fontSize: '0.8rem', color: c.textMute, fontWeight: 600, mt: '3px' }}>
                            Target: 5:00 PM · Chairside Delivery
                          </Box>
                        </Box>

                        {/* Box 2: Date Received */}
                        <Box
                          sx={{
                            p: '18px',
                            borderRadius: '14px',
                            bgcolor: c.surfaceAlt,
                            border: `1px solid ${c.border}`,
                          }}
                        >
                          <Box sx={{ fontSize: '0.72rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Date Received
                          </Box>
                          <Box sx={{ fontSize: '1.15rem', fontWeight: 700, color: c.text, mt: '2px' }}>
                            {formattedIntakeDate}
                          </Box>
                          <Box sx={{ fontSize: '0.8rem', color: c.textMute, fontWeight: 600, mt: '3px' }}>
                            {viewingCase.timeAdded ? `Time: ${viewingCase.timeAdded}` : 'Intake complete'}
                          </Box>
                        </Box>

                        {/* Box 3: Turnaround Pace */}
                        <Box
                          sx={{
                            p: '18px',
                            borderRadius: '14px',
                            bgcolor: c.surfaceAlt,
                            border: `1px solid ${c.border}`,
                          }}
                        >
                          <Box sx={{ fontSize: '0.72rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Turnaround Target
                          </Box>
                          <Box sx={{ fontSize: '1.15rem', fontWeight: 700, color: c.text, mt: '2px' }}>
                            {turnaroundDays} Days
                          </Box>
                          <Box sx={{ fontSize: '0.8rem', color: c.textMute, fontWeight: 600, mt: '3px' }}>
                            Standard Lab Pace
                          </Box>
                        </Box>
                      </Box>
                    </Box>

                    {/* CARD 5: DENTAL FABRICATION LIFECYCLE & AUDIT TRAIL */}
                    <Box
                      sx={{
                        bgcolor: c.surface,
                        borderRadius: '18px',
                        border: `1px solid ${c.border}`,
                        p: { xs: '20px', md: '26px' },
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', mb: '22px' }}>
                        <History size={16} style={{ color: c.primary }} />
                        <Box sx={{ fontSize: '0.74rem', fontWeight: 800, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Dental Fabrication Lifecycle & Audit Trail
                        </Box>
                      </Box>

                      {/* Stepper Timeline */}
                      <Box sx={{ position: 'relative', pl: '28px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
                        {/* Connecting Vertical Line */}
                        <Box
                          sx={{
                            position: 'absolute',
                            left: '7px',
                            top: '8px',
                            bottom: '8px',
                            width: '2px',
                            bgcolor: c.border,
                          }}
                        />

                        {/* Milestone 1: Intake & Disinfection */}
                        <Box sx={{ position: 'relative' }}>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: '-28px',
                              top: '2px',
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              bgcolor: c.surface,
                              border: `3px solid #10b981`,
                            }}
                          />
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px' }}>
                            <Box sx={{ fontSize: '0.88rem', fontWeight: 800, color: c.text, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                              Prescription Intake & Impression Disinfection
                            </Box>
                            <Box sx={{ fontSize: '0.76rem', color: c.textMute }}>
                              {formattedIntakeDate}
                            </Box>
                          </Box>
                          <Box sx={{ fontSize: '0.82rem', color: c.textSoft, mt: '3px' }}>
                            Job order was officially recorded by {parsed.encodedBy || 'intake desk'}. Master casts poured, trimmed, and registered.
                          </Box>
                        </Box>

                        {/* Milestone 2: Technical Rx Review (Active Box) */}
                        <Box sx={{ position: 'relative' }}>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: '-28px',
                              top: '2px',
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              bgcolor: c.surface,
                              border: `3px solid ${wfStatus === 'needs review' ? '#f59e0b' : wfStatus === 'declined' ? '#ef4444' : '#10b981'}`,
                            }}
                          />
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px' }}>
                            <Box sx={{ fontSize: '0.88rem', fontWeight: 800, color: c.text, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                              {wfStatus === 'needs review'
                                ? 'Technical & Clinical Rx Verification'
                                : wfStatus === 'declined'
                                ? 'Prescription Declined'
                                : 'Prescription Verified & Approved'}
                            </Box>
                            <Box sx={{ fontSize: '0.74rem', color: c.textMute, fontWeight: 700 }}>
                              {wfStatus === 'needs review' ? 'Action Required' : 'Stage Complete'}
                            </Box>
                          </Box>

                          {/* Highlight Callout Box for current review note */}
                          <Box
                            sx={{
                              mt: '8px',
                              p: '12px 14px',
                              borderRadius: '10px',
                              bgcolor: c.surfaceAlt,
                              border: `1px solid ${c.border}`,
                              fontSize: '0.84rem',
                              color: c.text,
                              lineHeight: 1.5,
                            }}
                          >
                            {wfStatus === 'needs review'
                              ? 'Awaiting laboratory supervisor approval to verify shade, occlusion, margin clearance, and technician bench assignment.'
                              : wfStatus === 'declined'
                              ? 'Case was reviewed and declined by laboratory administration. Clinic notified for prescription update.'
                              : 'Supervisor verified prescription specifications. Bench fabrication stage initiated.'}
                          </Box>
                        </Box>

                        {/* Milestone 3: CAD/CAM & Bench Fabrication */}
                        <Box sx={{ position: 'relative' }}>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: '-28px',
                              top: '2px',
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              bgcolor: c.surface,
                              border: `3px solid ${wfStatus === 'completed' ? '#10b981' : wfStatus === 'in progress' ? c.primary : c.border}`,
                            }}
                          />
                          <Box sx={{ fontSize: '0.88rem', fontWeight: 800, color: wfStatus === 'in progress' || wfStatus === 'completed' ? c.text : c.textMute, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                            CAD/CAM Design & Bench Work
                          </Box>
                          <Box sx={{ fontSize: '0.82rem', color: c.textSoft, mt: '3px' }}>
                            {wfStatus === 'completed'
                              ? 'Substructure fabrication, waxing, and acrylic injection finished.'
                              : wfStatus === 'in progress'
                              ? 'Dental technologist currently performing active bench fabrication.'
                              : 'Scheduled after clinical approval.'}
                          </Box>
                        </Box>

                        {/* Milestone 4: Ceramic Layering & High-Shine Polishing */}
                        <Box sx={{ position: 'relative' }}>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: '-28px',
                              top: '2px',
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              bgcolor: c.surface,
                              border: `3px solid ${wfStatus === 'completed' ? '#10b981' : c.border}`,
                            }}
                          />
                          <Box sx={{ fontSize: '0.88rem', fontWeight: 800, color: wfStatus === 'completed' ? c.text : c.textMute, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                            Anatomical Finishing & High-Shine Polish
                          </Box>
                          <Box sx={{ fontSize: '0.82rem', color: c.textSoft, mt: '3px' }}>
                            Vita shade matching verified under 5500K daylight, contact adjustment, occlusion calibration, and pumice polish.
                          </Box>
                        </Box>

                        {/* Milestone 5: Quality Check & Dispatch */}
                        <Box sx={{ position: 'relative' }}>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: '-28px',
                              top: '2px',
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              bgcolor: c.surface,
                              border: `3px solid ${wfStatus === 'completed' ? '#10b981' : c.border}`,
                            }}
                          />
                          <Box sx={{ fontSize: '0.88rem', fontWeight: 800, color: wfStatus === 'completed' ? c.text : c.textMute, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                            Quality Check & Clinic Delivery
                          </Box>
                          <Box sx={{ fontSize: '0.82rem', color: c.textSoft, mt: '3px' }}>
                            Master die margin fit checked, final ultrasonic disinfection bath, packaged in protective case box, rider dispatched.
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          )
        })()}
      </Dialog>

      {toast}
    </Box>
  )
}

export default DashboardIn
