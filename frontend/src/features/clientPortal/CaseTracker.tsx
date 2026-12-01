import React, { useState } from 'react'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  Search,
  CheckCircle2,
  Eye,
  MessageSquare,
  ThumbsUp,
  RotateCcw,
  FileBox,
  Calendar,
  X,
  Send,
} from 'lucide-react'
import { Button, StatusPill, Pagination } from '../../shared/ui'
import { useDesign } from '../../theme/design'
import { JobOrder } from '../../types/api'

export interface CaseTrackerProps {
  cases: JobOrder[]
  onRefresh?: () => void
}

interface CADApprovalState {
  status: 'pending' | 'approved' | 'revision_requested'
  notes?: string
  updatedAt?: string
}

const GRID_COLS = {
  xs: '1fr',
  md: '1.1fr 1.6fr 1.3fr 0.9fr auto',
}

const parseOrderSummary = (desc?: string) => {
  if (!desc) return { title: 'Custom Dental Restoration', spec: '' }
  const parts = desc.split('|').map((s) => s.trim())
  const title = parts[0]?.replace(/^Type:\s*/i, '') || 'Custom Dental Restoration'
  const unitPart = parts.find((p) => /^Units\/shade:/i.test(p))
  const spec = unitPart
    ? unitPart.replace(/^Units\/shade:\s*/i, '').replace(/\s*\([^)]+\)/, '').trim()
    : ''
  return { title, spec }
}

const getStatusTone = (status?: string) => {
  if (status === 'completed') return 'success' as const
  if (status === 'in-progress') return 'warning' as const
  return 'primary' as const
}

const formatDueDate = (dueDate?: string | null) =>
  dueDate
    ? new Date(dueDate).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '3-5 Working Days'

const PIPELINE_STEPS = [
  { id: 1, key: 'new', label: 'Order Received', desc: 'Prescription & files validated' },
  { id: 2, key: 'scan_qc', label: 'Prep & Scan QC', desc: 'Margin & bite verified' },
  { id: 3, key: 'cad_design', label: 'CAD Design', desc: 'Digital crown/coping modeled' },
  { id: 4, key: 'production', label: 'Milling & Ceramic', desc: 'Sintering, layering & glazing' },
  { id: 5, key: 'qc_passed', label: 'Quality Inspection', desc: 'Fit, shade & contact check' },
  { id: 6, key: 'dispatched', label: 'Out for Delivery', desc: 'Assigned to lab messenger' },
  { id: 7, key: 'completed', label: 'Delivered', desc: 'Received at dental clinic' },
]

export const CaseTracker: React.FC<CaseTrackerProps> = ({ cases }) => {
  const { c, fonts } = useDesign()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedCase, setSelectedCase] = useState<JobOrder | null>(null)
  const [cadApprovalMap, setCadApprovalMap] = useState<Record<number, CADApprovalState>>({})
  const [revisionNote, setRevisionNote] = useState('')
  const [showRevisionInput, setShowRevisionInput] = useState(false)
  const [commentsThread, setCommentsThread] = useState<Record<number, Array<{ sender: string; text: string; time: string }>>>({
    73: [
      { sender: 'Lab Technician (Marco)', text: 'Scans imported cleanly. 1.2mm occlusal clearance verified.', time: 'Yesterday 10:15 AM' },
      { sender: 'Dr. Doe', text: 'Please ensure high polish on palatal surface.', time: 'Yesterday 11:30 AM' },
    ],
  })
  const [newComment, setNewComment] = useState('')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 8

  // Helper to get step index for a case
  const getStepIndex = (status?: string, id?: number) => {
    switch (status) {
      case 'completed':
        return 6
      case 'accepted':
      case 'ready':
        return 5
      case 'in-progress':
        // pseudo distribute based on ID
        return (Number(id) % 3) + 2 // steps 2, 3, or 4
      case 'new':
      default:
        return 0
    }
  }

  // Filter cases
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
  const paginatedCases = filteredCases.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handleApproveCad = (caseId: number) => {
    setCadApprovalMap((prev) => ({
      ...prev,
      [caseId]: {
        status: 'approved',
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    }))
    setShowRevisionInput(false)
  }

  const handleRequestRevision = (caseId: number) => {
    if (!revisionNote.trim()) return
    setCadApprovalMap((prev) => ({
      ...prev,
      [caseId]: {
        status: 'revision_requested',
        notes: revisionNote.trim(),
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    }))
    // Also post into comments
    setCommentsThread((prev) => ({
      ...prev,
      [caseId]: [
        ...(prev[caseId] || []),
        { sender: 'Dr. (Client)', text: `[CAD Revision Requested]: ${revisionNote.trim()}`, time: 'Just now' },
      ],
    }))
    setRevisionNote('')
    setShowRevisionInput(false)
  }

  const handleAddComment = (caseId: number) => {
    if (!newComment.trim()) return
    setCommentsThread((prev) => ({
      ...prev,
      [caseId]: [
        ...(prev[caseId] || []),
        { sender: 'Doctor / Clinic', text: newComment.trim(), time: 'Just now' },
      ],
    }))
    setNewComment('')
  }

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

        {/* Filter Chips */}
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
          <Box sx={{ fontSize: '1rem', fontWeight: 600, color: c.text }}>No cases match your search</Box>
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
          {/* Desktop Table Header */}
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

          {/* Dynamic Case Rows */}
          {paginatedCases.map((jo, index) => {
            const stepIdx = getStepIndex(jo.jobOrderStatus, jo.jobOrderID)
            const currentStep = PIPELINE_STEPS[stepIdx]
            const pct = Math.round(((stepIdx + 1) / PIPELINE_STEPS.length) * 100)
            const cadState = cadApprovalMap[jo.jobOrderID]
            const { title, spec } = parseOrderSummary(jo.jobOrderDescription)
            const isLast = index === paginatedCases.length - 1

            return (
              <Box
                key={jo.jobOrderID}
                onClick={() => setSelectedCase(jo)}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: GRID_COLS,
                  alignItems: { md: 'center' },
                  gap: { xs: '10px', md: '16px' },
                  px: { xs: '16px', md: '20px' },
                  py: { xs: '16px', md: '14px' },
                  borderBottom: isLast ? 'none' : `1px solid ${c.border}`,
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease',
                  '&:hover': { bgcolor: c.surfaceAlt },
                }}
              >
                {/* Col 1: Case # + Patient (+ Status on mobile) */}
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

                  {/* Mobile-only Status Pill */}
                  <Box sx={{ display: { xs: 'flex', md: 'none' }, flexShrink: 0 }}>
                    <StatusPill tone={getStatusTone(jo.jobOrderStatus)}>
                      {jo.jobOrderStatus ? String(jo.jobOrderStatus).toUpperCase() : 'NEW'}
                    </StatusPill>
                  </Box>
                </Box>

                {/* Col 2: Parsed Restoration Title & Unit/Shade Pill */}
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
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', mt: '4px', flexWrap: 'wrap' }}>
                    {spec && (
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          color: c.textSoft,
                          backgroundColor: c.surfaceAlt,
                          border: `1px solid ${c.border}`,
                          padding: '2px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        {spec}
                      </span>
                    )}
                    {cadState?.status === 'approved' && (
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: c.success, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <CheckCircle2 size={12} /> CAD Approved
                      </span>
                    )}
                    {cadState?.status === 'revision_requested' && (
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: c.warning, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <RotateCcw size={12} /> Revision
                      </span>
                    )}
                  </Box>
                </Box>

                {/* Col 3: Compact Stage + Thin Progress Bar */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: c.text }}>
                      {stepIdx + 1}/{PIPELINE_STEPS.length} • {currentStep?.label}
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
                        width: `${pct}%`,
                        height: '100%',
                        bgcolor: jo.jobOrderStatus === 'completed' ? c.success : c.primary,
                        borderRadius: '2px',
                      }}
                    />
                  </Box>
                </Box>

                {/* Col 4: Est. Due Date */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: { xs: 'space-between', md: 'flex-start' },
                    gap: '6px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: c.text,
                  }}
                >
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} style={{ color: c.primary }} />
                    <span>{formatDueDate(jo.dueDate)}</span>
                  </Box>
                </Box>

                {/* Col 5: Action Button (44px min touch target) */}
                <Box
                  sx={{ display: 'flex', justifyContent: 'flex-end' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="secondary"
                    size="md"
                    icon={<Eye size={15} />}
                    onClick={() => setSelectedCase(jo)}
                    style={{ minHeight: '44px', width: '100%' }}
                  >
                    Details & CAD
                  </Button>
                </Box>
              </Box>
            )
          })}
        </Box>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </Box>
      )}

      {/* Case Details & 3D CAD Approval Dialog */}
      <Dialog
        open={Boolean(selectedCase)}
        onClose={() => setSelectedCase(null)}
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
        {selectedCase && (
          <DialogContent sx={{ p: { xs: '16px', sm: '24px' }, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Modal Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${c.border}`, pb: '14px' }}>
              <Box>
                <Box sx={{ fontSize: { xs: '1.05rem', sm: '1.2rem' }, fontWeight: 700, fontFamily: fonts.display, color: c.text }}>
                  Case #{selectedCase.jobOrderID} • {selectedCase.patientName || 'Anonymous'}
                </Box>
                <Box sx={{ fontSize: '0.82rem', color: c.textSoft, marginTop: '2px' }}>
                  Submitted on {selectedCase.dateAdded
                    ? new Date(selectedCase.dateAdded).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                    : 'N/A'} • Due Date: {formatDueDate(selectedCase.dueDate)}
                </Box>
              </Box>
              <button
                type="button"
                aria-label="Close case details"
                onClick={() => setSelectedCase(null)}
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

            {/* 7-Step Lab Progress (Inside Detail View Only) */}
            {(() => {
              const stepIdx = getStepIndex(selectedCase.jobOrderStatus, selectedCase.jobOrderID)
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
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minWidth: '540px' }}>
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

            {/* Prescription Breakdown */}
            <Box sx={{ bgcolor: c.surfaceAlt, p: '16px', borderRadius: '12px', border: `1px solid ${c.border}` }}>
              <Box sx={{ fontSize: '0.85rem', fontWeight: 700, color: c.text, mb: '8px' }}>
                Prescription & Clinical Specifications
              </Box>
              <Box sx={{ fontSize: '0.84rem', color: c.textSoft, lineHeight: 1.6 }}>
                {selectedCase.jobOrderDescription || 'Custom dental restoration.'}
              </Box>
              {selectedCase.remarks && (
                <Box sx={{ mt: '8px', fontSize: '0.82rem', color: c.primary, fontWeight: 600 }}>
                  Notes: {selectedCase.remarks}
                </Box>
              )}
            </Box>

            {/* 3D CAD Design Preview & Approval Area */}
            <Box
              sx={{
                border: `1px solid ${c.border}`,
                borderRadius: '16px',
                p: '18px',
                bgcolor: c.surface,
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileBox size={20} style={{ color: c.primary }} />
                  <span style={{ fontWeight: 700, fontSize: '0.96rem', color: c.text }}>
                    CAD Digital Design Preview & Approval
                  </span>
                </Box>

                {cadApprovalMap[selectedCase.jobOrderID]?.status === 'approved' ? (
                  <span style={{ color: c.success, fontWeight: 700, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={16} /> Approved by Doctor
                  </span>
                ) : cadApprovalMap[selectedCase.jobOrderID]?.status === 'revision_requested' ? (
                  <span style={{ color: c.warning, fontWeight: 700, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <RotateCcw size={16} /> Modification Pending Lab Action
                  </span>
                ) : (
                  <span style={{ color: c.primary, fontWeight: 600, fontSize: '0.82rem' }}>
                    Pending Doctor Review
                  </span>
                )}
              </Box>

              {/* Simulated 3D CAD Render Viewport */}
              <Box
                sx={{
                  height: '180px',
                  borderRadius: '12px',
                  bgcolor: '#0a0d14',
                  border: `1px solid ${c.borderStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  position: 'relative',
                  overflow: 'hidden',
                  background: 'radial-gradient(circle, #1a2233 0%, #080a0f 100%)',
                }}
              >
                {/* 3D Crown Representation */}
                <div
                  style={{
                    width: '70px',
                    height: '80px',
                    borderRadius: '12px 12px 24px 24px',
                    background: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 50%, #475569 100%)',
                    boxShadow: '0 8px 24px rgba(0,200,160,0.25)',
                    border: '1px solid #cbd5e1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0f172a',
                    fontWeight: 800,
                    fontSize: '0.8rem',
                  }}
                >
                  3D CAD
                </div>
                <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '10px' }}>
                  Interactive 3D Mesh • Margin verification complete (0.02mm fit)
                </div>
              </Box>

              {/* Approval Actions */}
              {cadApprovalMap[selectedCase.jobOrderID]?.status !== 'approved' && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                  {!showRevisionInput ? (
                    <>
                      <Button
                        variant="ghost"
                        size="md"
                        icon={<RotateCcw size={15} />}
                        onClick={() => setShowRevisionInput(true)}
                      >
                        Request Changes
                      </Button>
                      <Button
                        variant="primary"
                        size="md"
                        icon={<ThumbsUp size={15} />}
                        onClick={() => handleApproveCad(selectedCase.jobOrderID)}
                      >
                        Approve CAD Design
                      </Button>
                    </>
                  ) : (
                    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <textarea
                        className="hjm-input"
                        rows={2}
                        placeholder="Specify adjustment needed (e.g. increase proximal contact or lower cusp inclination)..."
                        value={revisionNote}
                        onChange={(e) => setRevisionNote(e.target.value)}
                      />
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <Button variant="ghost" size="md" onClick={() => setShowRevisionInput(false)}>
                          Cancel
                        </Button>
                        <Button
                          variant="danger"
                          size="md"
                          onClick={() => handleRequestRevision(selectedCase.jobOrderID)}
                        >
                          Send Revision Note
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Box>
              )}
            </Box>

            {/* Case Messages / Clarification Thread */}
            <Box sx={{ border: `1px solid ${c.border}`, borderRadius: '16px', p: '16px', bgcolor: c.surfaceAlt }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', mb: '12px' }}>
                <MessageSquare size={18} style={{ color: c.primary }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: c.text }}>
                  Case Discussion & Clarifications
                </span>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '160px', overflowY: 'auto', mb: '12px' }}>
                {(commentsThread[selectedCase.jobOrderID] || []).map((msg, i) => (
                  <Box
                    key={i}
                    sx={{
                      p: '8px 12px',
                      borderRadius: '8px',
                      bgcolor: c.surface,
                      border: `1px solid ${c.border}`,
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: c.textMute, mb: '3px' }}>
                      <strong style={{ color: c.text }}>{msg.sender}</strong>
                      <span>{msg.time}</span>
                    </Box>
                    <Box sx={{ fontSize: '0.84rem', color: c.text }}>{msg.text}</Box>
                  </Box>
                ))}
              </Box>

              {/* Message Input */}
              <Box sx={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  className="hjm-input"
                  placeholder="Type note or question for the dental technician..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment(selectedCase.jobOrderID)}
                />
                <Button
                  variant="primary"
                  size="md"
                  icon={<Send size={15} />}
                  onClick={() => handleAddComment(selectedCase.jobOrderID)}
                >
                  Send
                </Button>
              </Box>
            </Box>
          </DialogContent>
        )}
      </Dialog>
    </Box>
  )
}
