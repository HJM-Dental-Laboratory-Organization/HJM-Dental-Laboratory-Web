import React, { useState } from 'react'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  Search,
  CheckCircle2,
  Eye,
  FileBox,
  Calendar,
  X,
  ClipboardList,
  Truck,
  Printer,
  XCircle,
} from 'lucide-react'
import { Button, Field, StatusPill, Pagination } from '../../shared/ui'
import { api } from '../../services/axiosInstance'
import { invalidateCache } from '../../shared/utils/queryCache'
import { useDesign } from '../../theme/design'
import { JobOrder } from '../../types/api'
import { printCaseReport } from '../../shared/utils/printCaseReport'
import { formatShortDate } from '../../shared/utils/dateUtils'

export interface CaseTrackerProps {
  cases: JobOrder[]
  onRefresh?: () => void
  onRequestPickup?: (jobOrder: JobOrder) => void
}

const GRID_COLS = {
  xs: '1fr',
  md: '1.1fr 1.6fr 1.3fr 0.9fr auto',
}

interface ParsedOrder {
  title: string
  spec: string
  teeth: string[]
  items: string
  encodedBy: string
  remarks: string
  rawFallback?: string
}

const parseOrderDetails = (desc?: string): ParsedOrder => {
  if (!desc) {
    return {
      title: 'Custom Dental Restoration',
      spec: '',
      teeth: [],
      items: '',
      encodedBy: '',
      remarks: '',
    }
  }
  const parts = desc.split('|').map((s) => s.trim())
  if (parts.length === 1 && !/^Type:/i.test(parts[0])) {
    return {
      title: parts[0],
      spec: '',
      teeth: [],
      items: '',
      encodedBy: '',
      remarks: '',
      rawFallback: desc,
    }
  }

  const getField = (prefix: RegExp) =>
    parts.find((p) => prefix.test(p))?.replace(prefix, '').trim() || ''

  const title = getField(/^Type:\s*/i) || 'Custom Dental Restoration'
  const rawUnits = getField(/^Units\/shade:\s*/i)
  const teethMatch = rawUnits.match(/\((#[^)]+)\)/)
  const teeth = teethMatch
    ? teethMatch[1].split(',').map((t) => t.trim()).filter(Boolean)
    : []
  const spec = rawUnits
    .replace(/\(s\)/gi, 's')
    .replace(/\s*\([^)]+\)/g, '')
    .trim()

  return {
    title,
    spec,
    teeth,
    items: getField(/^Items:\s*/i),
    encodedBy: getField(/^Encoded by:\s*/i),
    remarks: getField(/^Remarks:\s*/i),
  }
}

const getStatusTone = (status?: string) => {
  const s = String(status || '').toLowerCase()
  if (s === 'completed') return 'success' as const
  if (s === 'in-progress') return 'warning' as const
  if (s === 'declined' || s === 'cancelled') return 'danger' as const
  return 'primary' as const
}

const formatDueDate = (dueDate?: string | null) =>
  formatShortDate(dueDate, '3-5 Working Days')

const PIPELINE_STEPS = [
  { id: 1, key: 'new', label: 'Order Received' },
  { id: 2, key: 'in-progress', label: 'In Production' },
  { id: 3, key: 'accepted', label: 'Out for Delivery' },
  { id: 4, key: 'completed', label: 'Delivered' },
]

export const CaseTracker: React.FC<CaseTrackerProps> = ({ cases, onRefresh, onRequestPickup }) => {
  const { c, fonts } = useDesign()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedCaseId, setSelectedCaseId] = useState<number | null>(null)
  const selectedCase = cases.find((c) => c.jobOrderID === selectedCaseId) || null
  const [currentPage, setCurrentPage] = useState(1)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const pageSize = 8

  const resetCancelState = () => {
    setCancelOpen(false)
    setCancelReason('')
    setCancelError('')
  }

  const handleConfirmCancel = async () => {
    if (!selectedCase || cancelling) return
    const reason = cancelReason.trim()
    if (reason.length < 3) {
      setCancelError('Please provide a reason for cancellation (at least 3 characters).')
      return
    }
    setCancelling(true)
    setCancelError('')
    try {
      await api.post(`/joborders/${selectedCase.jobOrderID}/cancel`, { reason })
      invalidateCache('jobOrders:')
      resetCancelState()
      setSelectedCaseId(null)
      onRefresh?.()
    } catch (err: any) {
      setCancelError(
        err?.response?.data?.error?.message ||
          err?.response?.data?.message ||
          'Failed to cancel case. Please try again.'
      )
    } finally {
      setCancelling(false)
    }
  }

  const getStepIndex = (status?: string) => {
    switch (String(status || '').toLowerCase()) {
      case 'completed':
        return 3
      case 'accepted':
      case 'ready':
        return 2
      case 'in-progress':
        return 1
      case 'new':
      case 'needs-review':
      default:
        return 0
    }
  }

  const filteredCases = cases.filter((jo) => {
    const q = searchTerm.toLowerCase().trim()
    const matchesSearch =
      !q ||
      String(jo.jobOrderID).includes(q) ||
      (jo.patientName || '').toLowerCase().includes(q) ||
      (jo.jobOrderDescription || '').toLowerCase().includes(q) ||
      (jo.dentistName || '').toLowerCase().includes(q)

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'new' && jo.jobOrderStatus === 'new') ||
      (statusFilter === 'in-progress' && jo.jobOrderStatus === 'in-progress') ||
      (statusFilter === 'completed' && jo.jobOrderStatus === 'completed')

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.max(1, Math.ceil(filteredCases.length / pageSize))
  const paginatedCases = filteredCases.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const selectedParsed = selectedCase
    ? parseOrderDetails(selectedCase.jobOrderDescription)
    : null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Search and Filters Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '16px 20px',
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
            placeholder="Search by Patient name, Case #, or restoration..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
          />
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
            { id: 'all', label: `All Cases (${cases.length})` },
            { id: 'new', label: 'New / Intake' },
            { id: 'in-progress', label: 'In Production' },
            { id: 'completed', label: 'Completed' },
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
                  transition: 'all 0.15s ease',
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </Box>
      </Box>

      {/* Responsive Case Table (Desktop) / Stacked Cards (Mobile) */}
      {paginatedCases.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            padding: '48px 24px',
            bgcolor: c.surface,
            borderRadius: '16px',
            border: `1px solid ${c.border}`,
          }}
        >
          <FileBox size={40} style={{ color: c.textMute, margin: '0 auto 12px' }} />
          <Box sx={{ fontSize: '1rem', fontWeight: 600, color: c.text }}>
            No cases match your search
          </Box>
          <Box sx={{ fontSize: '0.84rem', color: c.textSoft, marginTop: '4px' }}>
            Try adjusting your search criteria or submit a new digital Rx order.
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
            <span>Case & Patient</span>
            <span>Restoration & Shade</span>
            <span>Current Stage</span>
            <span>Est. Due</span>
            <span style={{ textAlign: 'right' }}>Action</span>
          </Box>

          {paginatedCases.map((jo, index) => {
            const stepIdx = getStepIndex(jo.jobOrderStatus)
            const currentStep = PIPELINE_STEPS[stepIdx]
            const pct = Math.round(((stepIdx + 1) / PIPELINE_STEPS.length) * 100)
            const { title, spec } = parseOrderDetails(jo.jobOrderDescription)
            const isLast = index === paginatedCases.length - 1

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
                {/* Col 1: Case # + Patient */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontFamily: fonts.display,
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: c.primary,
                        }}
                      >
                        #{jo.jobOrderID}
                      </span>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: '0.92rem',
                          color: c.text,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {jo.patientName || 'Anonymous Patient'}
                      </span>
                    </Box>
                    {jo.dentistName && (
                      <Box sx={{ fontSize: '0.76rem', color: c.textSoft, mt: '2px' }}>
                        Dr. {jo.dentistName}
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ display: { xs: 'flex', md: 'none' }, flexShrink: 0 }}>
                    <StatusPill tone={getStatusTone(jo.jobOrderStatus)}>
                      {jo.jobOrderStatus ? String(jo.jobOrderStatus).toUpperCase() : 'NEW'}
                    </StatusPill>
                  </Box>
                </Box>

                {/* Col 2: Restoration & Compact Unit/Shade Badge */}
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
                    {title}
                  </Box>
                  {spec && (
                    <Box sx={{ mt: '4px' }}>
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          color: c.textSoft,
                          backgroundColor: c.surfaceAlt,
                          border: `1px solid ${c.border}`,
                          padding: '2px 8px',
                          borderRadius: '6px',
                          display: 'inline-block',
                        }}
                      >
                        {spec}
                      </span>
                    </Box>
                  )}
                </Box>

                {/* Col 3: Compact Stage + Thin Progress Bar */}
                <Box>
                  {(() => {
                    const isDeclined = ['declined', 'cancelled'].includes(
                      String(jo.jobOrderStatus || '').toLowerCase()
                    )
                    const barColor = isDeclined
                      ? c.danger
                      : jo.jobOrderStatus === 'completed'
                        ? c.success
                        : c.primary
                    return (
                      <>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: isDeclined ? c.danger : c.text }}>
                            {isDeclined ? 'Declined / Closed' : `${stepIdx + 1}/${PIPELINE_STEPS.length} • ${currentStep?.label}`}
                          </span>
                          <Box sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
                            <StatusPill tone={getStatusTone(jo.jobOrderStatus)}>
                              {jo.jobOrderStatus ? String(jo.jobOrderStatus).toUpperCase() : 'NEW'}
                            </StatusPill>
                          </Box>
                        </Box>
                        <Box sx={{ height: '4px', borderRadius: '2px', bgcolor: c.border, mt: '6px', overflow: 'hidden' }}>
                          <Box
                            sx={{
                              width: `${isDeclined ? 100 : pct}%`,
                              height: '100%',
                              bgcolor: barColor,
                              borderRadius: '2px',
                            }}
                          />
                        </Box>
                      </>
                    )
                  })()}
                </Box>

                {/* Col 4: Est. Due Date */}
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: c.text,
                  }}
                >
                  <Calendar size={14} style={{ color: c.primary }} />
                  <span>{formatDueDate(jo.dueDate)}</span>
                </Box>

                {/* Col 5: Details Button Only */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="secondary"
                    size="md"
                    icon={<Eye size={15} />}
                    onClick={() => setSelectedCaseId(jo.jobOrderID)}
                    style={{ minHeight: '44px', width: '100%' }}
                  >
                    Details
                  </Button>
                </Box>
              </Box>
            )
          })}
        </Box>
      )}

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </Box>
      )}

      {/* Case Details Dialog */}
      <Dialog
        open={Boolean(selectedCase)}
        onClose={() => setSelectedCaseId(null)}
        maxWidth="md"
        fullWidth
        sx={{
          '& .MuiDialog-container': {
            alignItems: { xs: 'flex-end', sm: 'center' },
          },
        }}
        PaperProps={{
          sx: {
            bgcolor: c.surface,
            color: c.text,
            m: { xs: 0, sm: 2 },
            width: '100%',
            maxHeight: { xs: '92dvh', sm: '90vh' },
            borderRadius: { xs: '20px 20px 0 0', sm: '20px' },
            border: `1px solid ${c.borderStrong}`,
            p: 0,
            overflow: 'hidden',
          },
        }}
      >
        {selectedCase && selectedParsed && (
          <DialogContent sx={{ p: { xs: '16px', sm: '24px' }, display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Modal Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: `1px solid ${c.border}`,
                pb: '14px',
                gap: '12px',
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1.15rem', fontWeight: 700, fontFamily: fonts.display, color: c.text }}>
                    Case #{selectedCase.jobOrderID} • {selectedCase.patientName || 'Anonymous'}
                  </span>
                  <StatusPill tone={getStatusTone(selectedCase.jobOrderStatus)}>
                    {selectedCase.jobOrderStatus ? String(selectedCase.jobOrderStatus).toUpperCase() : 'NEW'}
                  </StatusPill>
                </Box>
                <Box sx={{ fontSize: '0.82rem', color: c.textSoft, mt: '4px' }}>
                  Submitted {selectedCase.dateAdded
                    ? new Date(selectedCase.dateAdded).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                    : 'N/A'} • Est. Due: {formatDueDate(selectedCase.dueDate)}
                </Box>
              </Box>
              <button
                type="button"
                aria-label="Close case details"
                onClick={() => setSelectedCaseId(null)}
                style={{
                  border: 'none',
                  background: 'none',
                  color: c.textSoft,
                  cursor: 'pointer',
                  minWidth: '44px',
                  minHeight: '44px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={20} />
              </button>
            </Box>

            {/* 7-Step Lab Progress */}
            {(() => {
              const stepIdx = getStepIndex(selectedCase.jobOrderStatus)
              return (
                <Box
                  sx={{
                    bgcolor: c.surfaceAlt,
                    p: '14px 16px',
                    borderRadius: '12px',
                    border: `1px solid ${c.border}`,
                    overflowX: 'auto',
                    flexShrink: 0,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minWidth: '360px' }}>
                    {PIPELINE_STEPS.map((step, idx) => {
                      const isPast = idx < stepIdx
                      const isCurrent = idx === stepIdx
                      const isFuture = idx > stepIdx
                      return (
                        <Box key={step.id} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', flex: 1 }}>
                          <div
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              backgroundColor: isCurrent ? c.primary : isPast ? c.success : c.surface,
                              border: isFuture ? `2px solid ${c.borderStrong}` : 'none',
                              color: isFuture ? c.textMute : '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              boxShadow: isCurrent ? `0 0 0 4px ${c.primary}33` : 'none',
                            }}
                          >
                            {isPast ? <CheckCircle2 size={16} /> : step.id}
                          </div>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: isCurrent ? 700 : 600,
                              color: isCurrent ? c.primary : isPast ? c.text : c.textMute,
                              marginTop: '6px',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {step.label}
                          </span>
                        </Box>
                      )
                    })}
                  </Box>
                </Box>
              )
            })()}

            {/* Structured Clinical Specifications */}
            <Box sx={{ bgcolor: c.surfaceAlt, p: '16px', borderRadius: '12px', border: `1px solid ${c.border}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 700, color: c.text, mb: '12px' }}>
                <ClipboardList size={16} style={{ color: c.primary }} />
                <span>Clinical Specifications</span>
              </Box>

              {selectedParsed.rawFallback ? (
                <Box sx={{ fontSize: '0.84rem', color: c.textSoft, lineHeight: 1.6 }}>
                  {selectedParsed.rawFallback}
                </Box>
              ) : (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: '12px 20px',
                    fontSize: '0.84rem',
                  }}
                >
                  <Box>
                    <Box sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: c.textMute }}>
                      Restoration
                    </Box>
                    <Box sx={{ fontWeight: 600, color: c.text, mt: '2px' }}>{selectedParsed.title}</Box>
                  </Box>

                  <Box>
                    <Box sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: c.textMute }}>
                      Units & Shade
                    </Box>
                    <Box sx={{ fontWeight: 600, color: c.text, mt: '2px' }}>
                      {selectedParsed.spec || `${selectedCase.jobOrderQuantity || 1} Unit(s)`}
                    </Box>
                  </Box>

                  {selectedParsed.items && (
                    <Box>
                      <Box sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: c.textMute }}>
                        Submitted Materials
                      </Box>
                      <Box sx={{ color: c.text, mt: '2px' }}>{selectedParsed.items}</Box>
                    </Box>
                  )}

                  {selectedParsed.encodedBy && (
                    <Box>
                      <Box sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: c.textMute }}>
                        Encoded By
                      </Box>
                      <Box sx={{ color: c.text, mt: '2px' }}>{selectedParsed.encodedBy}</Box>
                    </Box>
                  )}

                  {selectedParsed.teeth.length > 0 && (
                    <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
                      <Box sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: c.textMute, mb: '6px' }}>
                        Tooth Numbers ({selectedParsed.teeth.length})
                      </Box>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {selectedParsed.teeth.map((tooth) => (
                          <span
                            key={tooth}
                            style={{
                              fontSize: '0.76rem',
                              fontWeight: 600,
                              color: c.primary,
                              backgroundColor: c.surface,
                              border: `1px solid ${c.border}`,
                              padding: '3px 8px',
                              borderRadius: '6px',
                            }}
                          >
                            {tooth}
                          </span>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>
              )}
            </Box>

            {/* Lab Remarks & Delivery Updates */}
            <Box sx={{ p: '14px 16px', borderRadius: '12px', border: `1px solid ${c.border}`, bgcolor: c.surface }}>
              <Box sx={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: c.textMute, mb: '4px' }}>
                Clinical Notes & Lab Updates
              </Box>
              <Box sx={{ fontSize: '0.85rem', color: selectedCase.remarks || selectedParsed.remarks ? c.text : c.textSoft }}>
                {selectedCase.remarks || selectedParsed.remarks || 'No lab updates or delivery notes recorded yet.'}
              </Box>
            </Box>

            {cancelOpen && (
              <Box
                sx={{
                  p: '14px 16px',
                  borderRadius: '12px',
                  border: `1px solid ${c.danger}`,
                  bgcolor: `${c.danger}10`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <Field label="Reason for Cancellation" required>
                  <textarea
                    className="hjm-input"
                    rows={2}
                    value={cancelReason}
                    onChange={(e) => {
                      setCancelReason(e.target.value)
                      if (cancelError) setCancelError('')
                    }}
                    placeholder="e.g. Patient postponed treatment / wrong shade requested"
                  />
                </Field>
                {cancelError && (
                  <Box sx={{ fontSize: '0.82rem', fontWeight: 600, color: c.danger }}>
                    {cancelError}
                  </Box>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={resetCancelState}
                    disabled={cancelling}
                  >
                    Keep Case
                  </Button>
                  <Button
                    variant="danger"
                    size="md"
                    loading={cancelling}
                    onClick={handleConfirmCancel}
                  >
                    Confirm Cancel
                  </Button>
                </Box>
              </Box>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              {!cancelOpen &&
                ['new', 'needs-review', 'in-progress', 'in progress'].includes(
                  String(selectedCase.jobOrderStatus || '').toLowerCase()
                ) && (
                  <Button
                    variant="danger"
                    size="md"
                    icon={<XCircle size={15} />}
                    onClick={() => setCancelOpen(true)}
                    style={{ minHeight: '44px' }}
                  >
                    Cancel Case
                  </Button>
                )}
              {String(selectedCase.jobOrderStatus || '').toLowerCase() === 'completed' && (
                <Button
                  variant="secondary"
                  size="md"
                  icon={<Printer size={15} />}
                  onClick={() =>
                    printCaseReport({
                      jobOrderID: selectedCase.jobOrderID,
                      patientName: selectedCase.patientName,
                      clinicName:
                        selectedCase.dentistName ||
                        selectedCase.clientName ||
                        `Client #${selectedCase.clientID}`,
                      statusLabel: selectedCase.jobOrderStatus
                        ? String(selectedCase.jobOrderStatus).toUpperCase()
                        : 'NEW',
                      dateReceived: selectedCase.dateAdded
                        ? new Date(selectedCase.dateAdded).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'N/A',
                      dueDate: formatDueDate(selectedCase.dueDate),
                      restoration: selectedParsed.title,
                      quantity: selectedCase.jobOrderQuantity || 1,
                      shade: selectedParsed.spec,
                      teeth: selectedParsed.teeth,
                      physicalItems: selectedParsed.items
                        ? selectedParsed.items.split(',').map((s) => s.trim()).filter(Boolean)
                        : [],
                      clinicalNotes:
                        selectedCase.remarks || selectedParsed.remarks || selectedParsed.rawFallback,
                      encodedBy: selectedParsed.encodedBy,
                    })
                  }
                  style={{ minHeight: '44px' }}
                >
                  Print Report
                </Button>
              )}
              {onRequestPickup &&
                ['new', 'needs-review', 'needs review'].includes(
                  String(selectedCase.jobOrderStatus || '').toLowerCase()
                ) && (
                <Button
                  variant="secondary"
                  size="md"
                  icon={<Truck size={15} />}
                  onClick={() => {
                    const target = selectedCase
                    setSelectedCaseId(null)
                    onRequestPickup(target)
                  }}
                  style={{ minHeight: '44px' }}
                >
                  Schedule Pick-up for Case #{selectedCase.jobOrderID}
                </Button>
              )}
            </Box>
          </DialogContent>
        )}
      </Dialog>
    </Box>
  )
}

export default CaseTracker
