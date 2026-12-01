import React, { useState } from 'react'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  Search,
  CheckCircle2,
  Clock,
  Truck,
  Eye,
  MessageSquare,
  ThumbsUp,
  RotateCcw,
  AlertCircle,
  FileBox,
  User,
  Calendar,
  X,
  Send,
} from 'lucide-react'
import { Button, Card, StatusPill, Pagination, getTruncatedPageNumbers } from '../../shared/ui'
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

const PIPELINE_STEPS = [
  { id: 1, key: 'new', label: 'Order Received', desc: 'Prescription & files validated' },
  { id: 2, key: 'scan_qc', label: 'Prep & Scan QC', desc: 'Margin & bite verified' },
  { id: 3, key: 'cad_design', label: 'CAD Design', desc: 'Digital crown/coping modeled' },
  { id: 4, key: 'production', label: 'Milling & Ceramic', desc: 'Sintering, layering & glazing' },
  { id: 5, key: 'qc_passed', label: 'Quality Inspection', desc: 'Fit, shade & contact check' },
  { id: 6, key: 'dispatched', label: 'Out for Delivery', desc: 'Assigned to lab messenger' },
  { id: 7, key: 'completed', label: 'Delivered', desc: 'Received at dental clinic' },
]

export const CaseTracker: React.FC<CaseTrackerProps> = ({ cases, onRefresh }) => {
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
                  borderRadius: '20px',
                  border: active ? `1px solid ${c.primary}` : `1px solid ${c.border}`,
                  backgroundColor: active ? c.primary : c.surfaceAlt,
                  color: active ? '#FFFFFF' : c.textSoft,
                  fontSize: '0.82rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </Box>
      </Box>

      {/* Case Grid / Cards */}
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {paginatedCases.map((jo) => {
            const stepIdx = getStepIndex(jo.jobOrderStatus, jo.jobOrderID)
            const currentStep = PIPELINE_STEPS[stepIdx]
            const cadState = cadApprovalMap[jo.jobOrderID]

            return (
              <Box
                key={jo.jobOrderID}
                sx={{
                  bgcolor: c.surface,
                  border: `1px solid ${c.border}`,
                  borderRadius: '16px',
                  padding: '18px 22px',
                  boxShadow: c.shadow,
                  transition: 'border-color 0.15s ease',
                  '&:hover': {
                    borderColor: c.borderStrong,
                  },
                }}
              >
                {/* Header Row */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '14px',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        fontFamily: fonts.display,
                        fontWeight: 700,
                        fontSize: '1.05rem',
                        color: c.primary,
                      }}
                    >
                      Case #{jo.jobOrderID}
                    </span>
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: '0.96rem',
                        color: c.text,
                      }}
                    >
                      {jo.patientName || 'Anonymous Patient'}
                    </span>
                    {jo.dentistName && (
                      <span style={{ fontSize: '0.82rem', color: c.textSoft }}>
                        • Dr. {jo.dentistName}
                      </span>
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {cadState?.status === 'approved' && (
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          backgroundColor: `${c.success}20`,
                          color: c.success,
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <CheckCircle2 size={13} /> CAD Approved
                      </span>
                    )}
                    {cadState?.status === 'revision_requested' && (
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          backgroundColor: `${c.warning}20`,
                          color: c.warning,
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <RotateCcw size={13} /> Revision Requested
                      </span>
                    )}
                    <StatusPill
                      tone={
                        jo.jobOrderStatus === 'completed'
                          ? 'success'
                          : jo.jobOrderStatus === 'in-progress'
                            ? 'warning'
                            : 'primary'
                      }
                    >
                      {jo.jobOrderStatus ? String(jo.jobOrderStatus).toUpperCase() : 'NEW'}
                    </StatusPill>

                    <Button
                      variant="secondary"
                      size="md"
                      icon={<Eye size={15} />}
                      onClick={() => setSelectedCase(jo)}
                    >
                      Details & CAD
                    </Button>
                  </Box>
                </Box>

                {/* Description & Due Date Sub-info */}
                <Box
                  sx={{
                    fontSize: '0.86rem',
                    color: c.textSoft,
                    marginBottom: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <span>{jo.jobOrderDescription || 'Custom Dental Restoration'}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600, color: c.text }}>
                    <Calendar size={14} style={{ color: c.primary }} />
                    Est. Due: {jo.dueDate
                      ? new Date(jo.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                      : '3-5 Working Days'}
                  </span>
                </Box>

                {/* Live Progress Pipeline Stepper */}
                <Box
                  sx={{
                    bgcolor: c.surfaceAlt,
                    padding: '14px 16px',
                    borderRadius: '12px',
                    border: `1px solid ${c.border}`,
                    overflowX: 'auto',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      minWidth: '580px',
                      position: 'relative',
                    }}
                  >
                    {PIPELINE_STEPS.map((step, idx) => {
                      const isPast = idx < stepIdx
                      const isCurrent = idx === stepIdx
                      const isFuture = idx > stepIdx

                      return (
                        <Box
                          key={step.id}
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center',
                            flex: 1,
                            position: 'relative',
                            zIndex: 1,
                          }}
                        >
                          {/* Circle Icon */}
                          <div
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              backgroundColor: isCurrent
                                ? c.primary
                                : isPast
                                  ? c.success
                                  : c.surface,
                              border: isFuture ? `2px solid ${c.borderStrong}` : 'none',
                              color: isFuture ? c.textMute : '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              boxShadow: isCurrent ? `0 0 0 4px ${c.primary}33` : 'none',
                              transition: 'all 0.2s ease',
                            }}
                          >
                            {isPast ? <CheckCircle2 size={16} /> : step.id}
                          </div>

                          {/* Step Label */}
                          <span
                            style={{
                              fontSize: '0.74rem',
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
        PaperProps={{
          sx: {
            bgcolor: c.surface,
            color: c.text,
            borderRadius: '20px',
            border: `1px solid ${c.borderStrong}`,
            p: 0,
            overflow: 'hidden',
          },
        }}
      >
        {selectedCase && (
          <DialogContent sx={{ p: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Modal Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${c.border}`, pb: '14px' }}>
              <Box>
                <Box sx={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: fonts.display, color: c.text }}>
                  Case #{selectedCase.jobOrderID} • {selectedCase.patientName || 'Anonymous'}
                </Box>
                <Box sx={{ fontSize: '0.82rem', color: c.textSoft, marginTop: '2px' }}>
                  Submitted on {selectedCase.dateAdded
                    ? new Date(selectedCase.dateAdded).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                    : 'N/A'} • Due Date: {selectedCase.dueDate
                    ? new Date(selectedCase.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                    : '3-5 days'}
                </Box>
              </Box>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                style={{
                  border: 'none',
                  background: 'none',
                  color: c.textSoft,
                  cursor: 'pointer',
                  padding: '6px',
                }}
              >
                <X size={20} />
              </button>
            </Box>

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
