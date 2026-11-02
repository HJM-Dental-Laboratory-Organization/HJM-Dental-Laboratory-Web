import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import {
  ClipboardList,
  Search,
  Trash2,
  PlusCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Layers,
  Stethoscope,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Button, Card, ConfirmDialog, EmptyState, StatusPill, getStatusMeta, useToast } from '../shared/ui'
import { useDesign } from '../theme/design'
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
  patientName?: string
  jobOrderStatus?: string
  jobOrderDescription?: string
  dateAdded?: string
  dueDate?: string
}

type SortField = 'id' | 'dentist' | 'patient' | 'received' | 'dueDate' | 'status'
type SortOrder = 'asc' | 'desc'

const statusFilters = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'in progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
]

/** Generates standard pagination items: 1, 2, 3, ..., last */
const getPageNumbers = (current: number, total: number): (number | 'ellipsis')[] => {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  if (current <= 3) {
    return [1, 2, 3, 4, 'ellipsis', total]
  }
  if (current >= total - 2) {
    return [1, 'ellipsis', total - 3, total - 2, total - 1, total]
  }
  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total]
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const DashboardIn: React.FC = () => {
  const { c } = useDesign()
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

  const [toDelete, setToDelete] = useState<OrderRow | null>(null)
  const [deleting, setDeleting] = useState(false)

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

  const clientName = useCallback(
    (id: number) => clients.find((cl) => cl.clientID === id)?.clientName || `Client #${id}`,
    [clients]
  )

  // Counts by status for badges
  const counts = useMemo(() => {
    const base = tableDentistFilter ? orders.filter((o) => o.clientID === Number(tableDentistFilter)) : orders
    let newCount = 0
    let inProgressCount = 0
    let completedCount = 0
    base.forEach((o) => {
      const meta = getStatusMeta(o.jobOrderStatus)
      if (meta.label === 'New') newCount++
      else if (meta.label === 'In progress') inProgressCount++
      else if (meta.label === 'Completed') completedCount++
    })
    return {
      all: base.length,
      new: newCount,
      'in progress': inProgressCount,
      completed: completedCount,
    }
  }, [orders, tableDentistFilter])

  // Filter existing orders
  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((o) => {
      const meta = getStatusMeta(o.jobOrderStatus)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'new' && meta.label === 'New') ||
        (statusFilter === 'in progress' && meta.label === 'In progress') ||
        (statusFilter === 'completed' && meta.label === 'Completed')
      const matchesDentist = !tableDentistFilter || o.clientID === Number(tableDentistFilter)
      const matchesText =
        !q ||
        String(o.jobOrderID).includes(q) ||
        (o.patientName || '').toLowerCase().includes(q) ||
        clientName(o.clientID).toLowerCase().includes(q)
      return matchesStatus && matchesDentist && matchesText
    })
  }, [orders, search, statusFilter, tableDentistFilter, clientName])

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
          const sA = (a.jobOrderStatus || '').toLowerCase()
          const sB = (b.jobOrderStatus || '').toLowerCase()
          diff = sA.localeCompare(sB)
          break
        }
      }
      return sortOrder === 'asc' ? diff : -diff
    })
    return list
  }, [filteredOrders, sortField, sortOrder, clientName])

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(sortedOrders.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const startIndex = (safePage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, sortedOrders.length)
  const pagedOrders = sortedOrders.slice(startIndex, endIndex)
  const pageNumbers = getPageNumbers(safePage, totalPages)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortOrder(field === 'id' || field === 'received' ? 'desc' : 'asc')
    }
    setPage(1)
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await jobOrderService.delete(toDelete.jobOrderID)
      setOrders((prev) => prev.filter((o) => o.jobOrderID !== toDelete.jobOrderID))
      show(`Case #${toDelete.jobOrderID} was deleted.`, 'success')
      setToDelete(null)
    } catch (err: any) {
      show(errorMessage(err, 'We could not delete that case. Please try again.'), 'error')
    } finally {
      setDeleting(false)
    }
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
        title="Cases Already Received"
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
            flexDirection: { xs: 'column', lg: 'row' },
            gap: '12px',
            alignItems: { xs: 'stretch', lg: 'center' },
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: `1px solid ${c.border}`,
            bgcolor: c.surface,
          }}
        >
          {/* Left Controls: Search + Dentist Filter + Sort Selector */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
              flex: '1 1 auto',
            }}
          >
            {/* Search Input */}
            <Box sx={{ position: 'relative', flex: '1 1 220px', minWidth: { xs: '100%', sm: 220 } }}>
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
                style={{ paddingLeft: 38, height: 38, fontSize: '0.86rem' }}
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
                <option value="status-asc">Sort: Status</option>
              </select>
            </Box>
          </Box>

          {/* Right Controls: Status Filter Pills with Live Badges */}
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
                  <th>Description / Specs</th>
                  {renderSortHeader('Received', 'received')}
                  {renderSortHeader('Due Date', 'dueDate')}
                  {renderSortHeader('Status', 'status')}
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedOrders.map((order) => {
                  const meta = getStatusMeta(order.jobOrderStatus)
                  return (
                    <tr key={order.jobOrderID}>
                      <td style={{ fontWeight: 700, color: c.text }}>#{order.jobOrderID}</td>
                      <td style={{ fontWeight: 600 }}>{clientName(order.clientID)}</td>
                      <td>{order.patientName || 'Anonymous'}</td>
                      <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: c.textSoft, fontSize: '0.84rem' }}>
                        {order.jobOrderDescription || '—'}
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
                          variant="danger"
                          size="md"
                          onClick={() => setToDelete(order)}
                          aria-label={`Delete case ${order.jobOrderID}`}
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Footer with Summary on Left & Numbered Pagination (1, 2, 3, ... last) on Right */}
        {sortedOrders.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
              borderTop: `1px solid ${c.border}`,
              bgcolor: c.surface,
              fontSize: '0.85rem',
              color: c.textMute,
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            {/* Left: Range and Total Counter */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>Showing</span>
              <strong style={{ color: c.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {sortedOrders.length === 0 ? 0 : startIndex + 1}
              </strong>
              <span>to</span>
              <strong style={{ color: c.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {endIndex}
              </strong>
              <span>of</span>
              <strong style={{ color: c.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {sortedOrders.length}
              </strong>
              <span>cases</span>
            </Box>

            {/* Right: Numbered Pagination Controls (1, 2, 3, ... last) */}
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {/* Previous Page Button */}
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 32,
                    height: 32,
                    padding: '0 8px',
                    borderRadius: '7px',
                    border: `1px solid ${c.border}`,
                    backgroundColor: c.surfaceAlt,
                    color: safePage <= 1 ? c.textMute : c.text,
                    cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                    opacity: safePage <= 1 ? 0.35 : 1,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <ChevronLeft size={16} />
                </button>

                {/* Page Number Buttons: 1, 2, 3, ... (last) */}
                {pageNumbers.map((p, idx) => {
                  if (p === 'ellipsis') {
                    return (
                      <span
                        key={`ellipsis-${idx}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 24,
                          height: 32,
                          color: c.textMute,
                          fontSize: '0.85rem',
                          userSelect: 'none',
                        }}
                      >
                        …
                      </span>
                    )
                  }

                  const isActive = p === safePage
                  return (
                    <button
                      key={`page-${p}`}
                      type="button"
                      onClick={() => setPage(p)}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={`Page ${p}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: 32,
                        height: 32,
                        padding: '0 6px',
                        borderRadius: '7px',
                        border: `1.5px solid ${isActive ? c.primary : c.border}`,
                        backgroundColor: isActive ? c.primary : c.surfaceAlt,
                        color: isActive ? '#FFFFFF' : c.text,
                        fontWeight: isActive ? 800 : 600,
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                        boxShadow: isActive ? `0 2px 8px ${c.primarySoft}` : 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {p}
                    </button>
                  )
                })}

                {/* Next Page Button */}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 32,
                    height: 32,
                    padding: '0 8px',
                    borderRadius: '7px',
                    border: `1px solid ${c.border}`,
                    backgroundColor: c.surfaceAlt,
                    color: safePage >= totalPages ? c.textMute : c.text,
                    cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                    opacity: safePage >= totalPages ? 0.35 : 1,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </Box>
            )}
          </Box>
        )}
      </Card>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={toDelete ? `Delete Case #${toDelete.jobOrderID}?` : ''}
        message="This action cannot be undone. Are you sure you want to remove this case from the lab queue?"
        confirmLabel={deleting ? 'Deleting…' : 'Delete Case'}
        danger
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />

      {toast}
    </Box>
  )
}

export default DashboardIn
