import React, { useState, useEffect, useCallback } from 'react'
import { Box } from '@mui/material'
import {
  Truck,
  Calendar,
  Clock,
  MapPin,
  Package,
  CheckCircle2,
  Trash2,
  UserCheck,
  Search,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { api } from '../services/axiosInstance'
import { useEventStream } from '../hooks/useEventStream'
import { useDesign } from '../theme/design'
import {
  Button,
  Field,
  Modal,
  SkeletonRows,
  StatusPill,
  ConfirmDialog,
  Pagination,
  useToast,
} from '../shared/ui'
import { formatShortDate } from '../shared/utils/dateUtils'

const GRID_COLS = {
  xs: '1fr',
  md: '0.85fr 1.25fr 1.2fr 0.9fr 0.85fr auto',
}
const PAGE_SIZE = 8

interface AdminPickupRecord {
  pickupID: number
  clientID: number
  jobOrderID?: number | null
  clinicName: string
  address: string
  contactPhone?: string | null
  pickupDate: string
  timeSlot: string
  boxCount: number
  items: string[]
  instructions?: string | null
  status: 'requested' | 'rider_assigned' | 'in_transit' | 'received_at_lab' | 'cancelled'
  riderName?: string | null
  riderPhone?: string | null
  receivedBy?: string | null
}

const getStatusBadge = (status: string) => {
  if (status === 'received_at_lab') return { label: 'RECEIVED AT LAB', tone: 'success' as const }
  if (status === 'rider_assigned' || status === 'in_transit') {
    return { label: status === 'rider_assigned' ? 'RIDER DISPATCHED' : 'IN TRANSIT', tone: 'primary' as const }
  }
  if (status === 'cancelled') return { label: 'CANCELLED', tone: 'danger' as const }
  return { label: 'REQUESTED', tone: 'warning' as const }
}

interface PickupMonitoringProps {
  embedded?: boolean
}

const PickupMonitoring: React.FC<PickupMonitoringProps> = ({ embedded = false }) => {
  const { c, fonts } = useDesign()
  const { show, toast } = useToast()

  const [pickups, setPickups] = useState<AdminPickupRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [clinicFilter, setClinicFilter] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'date' | 'clinic'>('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [editing, setEditing] = useState<AdminPickupRecord | null>(null)
  const [riderName, setRiderName] = useState('')
  const [riderPhone, setRiderPhone] = useState('')
  const [receivedBy, setReceivedBy] = useState('')
  const [nextStatus, setNextStatus] = useState<AdminPickupRecord['status']>('rider_assigned')
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminPickupRecord | null>(null)

  const fetchPickups = useCallback(async () => {
    try {
      const res = await api.get('/pickups')
      const rows = res.data?.data || res.data || []
      if (Array.isArray(rows)) setPickups(rows)
    } catch {
      // Handled by auth interceptor
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPickups()
  }, [fetchPickups])

  useEventStream(() => {
    fetchPickups()
  })

  const openManageModal = (p: AdminPickupRecord) => {
    setEditing(p)
    setRiderName(p.riderName || '')
    setRiderPhone(p.riderPhone || '')
    setReceivedBy(p.receivedBy || '')
    setNextStatus(p.status === 'requested' ? 'rider_assigned' : p.status)
  }

  const handleSaveUpdate = async () => {
    if (!editing) return
    setSaving(true)
    try {
      await api.patch(`/pickups/${editing.pickupID}`, {
        status: nextStatus,
        riderName: riderName.trim() || null,
        riderPhone: riderPhone.trim() || null,
        receivedBy: receivedBy.trim() || null,
      })
      show(`Pickup PU-${editing.pickupID} updated.`, 'success')
      setEditing(null)
      await fetchPickups()
    } catch {
      show('Failed to update pickup request.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await api.delete(`/pickups/${deleteTarget.pickupID}`)
      show(`Pickup PU-${deleteTarget.pickupID} removed.`, 'info')
      setDeleteTarget(null)
      await fetchPickups()
    } catch {
      show('Failed to delete pickup record.', 'error')
    }
  }

  const clinicOptions = Array.from(new Set(pickups.map((p) => p.clinicName))).sort(
    (a, b) => a.localeCompare(b)
  )

  const filtered = pickups
    .filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (clinicFilter && p.clinicName !== clinicFilter) return false
      const q = searchQuery.toLowerCase().trim()
      if (!q) return true
      return (
        `pu-${p.pickupID}`.includes(q) ||
        String(p.pickupID).includes(q) ||
        (p.jobOrderID ? String(p.jobOrderID).includes(q) : false) ||
        p.clinicName.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        (p.riderName || '').toLowerCase().includes(q)
      )
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(a.pickupDate).getTime() - new Date(b.pickupDate).getTime()
      }
      if (sortBy === 'clinic') {
        return a.clinicName.localeCompare(b.clinicName)
      }
      return b.pickupID - a.pickupID
    })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {!embedded && (
        <DashboardHeader
          title="Pick-up Monitoring"
          subtitle="Dispatch lab messengers for clinic impression pick-ups and confirm lab receipt"
        />
      )}

      {/* Search & Filters Bar (Matches Outbound Deliveries) */}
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '240px' }}>
          <Search size={18} style={{ color: c.textSoft }} />
          <input
            type="text"
            className="hjm-input"
            style={{ border: 'none', background: 'transparent', padding: '6px 0' }}
            placeholder="Search by PU #, clinic, case #, rider, or address..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            aria-label="Filter pick-ups by clinic"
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
            aria-label="Sort pick-ups"
            className="hjm-input"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as 'newest' | 'date' | 'clinic')
              setCurrentPage(1)
            }}
            style={{ width: 'auto', minWidth: 165, height: 38, padding: '0 10px' }}
          >
            <option value="newest">Sort: Newest</option>
            <option value="date">Sort: Pick-up Date</option>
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
            pb: { xs: '2px', md: 0 },
          }}
        >
          {[
            { id: 'all', label: `All (${pickups.length})` },
            { id: 'requested', label: 'Requested' },
            { id: 'rider_assigned', label: 'Rider Dispatched' },
            { id: 'received_at_lab', label: 'Received at Lab' },
          ].map((tab) => {
            const active = statusFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id)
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

      {/* Unified Pickup Table / Responsive Cards */}
      {loading ? (
        <SkeletonRows count={5} variant="dispatch" />
      ) : paginated.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            p: '48px 24px',
            bgcolor: c.surface,
            borderRadius: '16px',
            border: `1px solid ${c.border}`,
          }}
        >
          <Truck size={40} style={{ color: c.textMute, margin: '0 auto 12px' }} />
          <Box sx={{ fontSize: '1rem', fontWeight: 600, color: c.text }}>
            No pick-up requests found
          </Box>
          <Box sx={{ fontSize: '0.84rem', color: c.textSoft, mt: '4px' }}>
            Requests submitted by clinics from the Client Portal will appear here automatically.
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
            <span>Pick-up &amp; Case</span>
            <span>Clinic &amp; Address</span>
            <span>Schedule &amp; Items</span>
            <span>Rider / Receipt</span>
            <span>Status</span>
            <span style={{ textAlign: 'right' }}>Action</span>
          </Box>

          {paginated.map((p, idx) => {
            const badge = getStatusBadge(p.status)
            const dateStr = formatShortDate(p.pickupDate, 'N/A')
            const isLast = idx === paginated.length - 1
            const isClosed = p.status === 'cancelled' || p.status === 'received_at_lab'

            return (
              <Box
                key={p.pickupID}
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
                {/* PU # & Case */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: fonts.display, fontWeight: 700, color: c.primary }}>
                      PU-{p.pickupID}
                    </span>
                    {p.jobOrderID && (
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: c.primary,
                          backgroundColor: `${c.primary}18`,
                          padding: '2px 7px',
                          borderRadius: '6px',
                        }}
                      >
                        Case #{p.jobOrderID}
                      </span>
                    )}
                  </Box>
                  <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
                    <StatusPill tone={badge.tone}>{badge.label}</StatusPill>
                  </Box>
                </Box>

                {/* Clinic & Address */}
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ fontWeight: 600, fontSize: '0.88rem', color: c.text }}>
                    {p.clinicName}
                  </Box>
                  <Box
                    sx={{
                      fontSize: '0.78rem',
                      color: c.textSoft,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      mt: '2px',
                    }}
                  >
                    <MapPin size={12} style={{ color: c.primary, flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.address}
                    </span>
                  </Box>
                </Box>

                {/* Schedule & Items */}
                <Box sx={{ minWidth: 0, fontSize: '0.8rem', color: c.textSoft }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', color: c.text, fontWeight: 500 }}>
                    <Calendar size={13} style={{ color: c.primary, flexShrink: 0 }} />
                    <span>{dateStr}</span>
                    <span>•</span>
                    <Clock size={12} style={{ flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.timeSlot}
                    </span>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px', mt: '2px' }}>
                    <Package size={12} style={{ color: c.primary, flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <strong>{p.boxCount} Box(es):</strong> {p.items.join(', ')}
                    </span>
                  </Box>
                </Box>

                {/* Rider / Receipt */}
                <Box sx={{ fontSize: '0.8rem', minWidth: 0 }}>
                  {p.riderName ? (
                    <Box sx={{ color: c.primary, fontWeight: 600 }}>
                      {p.riderName} {p.riderPhone ? `(${p.riderPhone})` : ''}
                    </Box>
                  ) : (
                    <Box sx={{ color: c.textMute }}>Unassigned</Box>
                  )}
                  {p.receivedBy && (
                    <Box sx={{ color: c.success, fontWeight: 600, fontSize: '0.76rem', mt: '2px' }}>
                      Recv: {p.receivedBy}
                    </Box>
                  )}
                </Box>

                {/* Desktop Status */}
                <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
                  <StatusPill tone={badge.tone}>{badge.label}</StatusPill>
                </Box>

                {/* Actions */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' }}>
                  {!isClosed && (
                    <Button
                      variant="primary"
                      size="md"
                      icon={<UserCheck size={15} />}
                      onClick={() => openManageModal(p)}
                      style={{ minHeight: '44px' }}
                    >
                      {p.status === 'requested' ? 'Assign Rider' : 'Update Status'}
                    </Button>
                  )}
                  {p.status === 'received_at_lab' && (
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
                      <CheckCircle2 size={15} /> Received
                    </span>
                  )}
                  <Button
                    variant="danger"
                    size="md"
                    icon={<Trash2 size={15} />}
                    onClick={() => setDeleteTarget(p)}
                    style={{ minHeight: '44px' }}
                  >
                    Delete
                  </Button>
                </Box>
              </Box>
            )
          })}
        </Box>
      )}

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </Box>
      )}

      {/* Manage Pickup Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Manage Pick-up PU-${editing?.pickupID}`}
        subtitle={editing?.clinicName}
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" disabled={saving} onClick={handleSaveUpdate}>
              {saving ? 'Saving...' : 'Save Update'}
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Status">
            <select
              className="hjm-input"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as AdminPickupRecord['status'])}
            >
              <option value="requested">Requested</option>
              <option value="rider_assigned">Rider Dispatched</option>
              <option value="in_transit">In Transit</option>
              <option value="received_at_lab">Received at Lab</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </Field>
          <Field label="Assigned Rider / Messenger">
            <input
              type="text"
              className="hjm-input"
              value={riderName}
              onChange={(e) => setRiderName(e.target.value)}
              placeholder="e.g. Kuya Ronald"
            />
          </Field>
          <Field label="Rider Contact #">
            <input
              type="text"
              className="hjm-input"
              value={riderPhone}
              onChange={(e) => setRiderPhone(e.target.value)}
              placeholder="e.g. +63 918 888 1234"
            />
          </Field>
          <Field label="Received By (At Lab)">
            <input
              type="text"
              className="hjm-input"
              value={receivedBy}
              onChange={(e) => setReceivedBy(e.target.value)}
              placeholder="e.g. Tech Marco"
            />
          </Field>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Pick-up Request?"
        message={`Remove PU-${deleteTarget?.pickupID} (${deleteTarget?.clinicName})?`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {toast}
    </div>
  )
}

export default PickupMonitoring
