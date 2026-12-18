import React from 'react'
import { Box, Dialog } from '@mui/material'
import { CheckCircle2, Printer, X, XCircle } from 'lucide-react'
import { Button, StatusPill, getStatusMeta } from '../../shared/ui'
import { useDesign } from '../../theme/design'
import { printCaseReport } from '../../shared/utils/printCaseReport'
import { parseOrderSpecs } from '../../shared/utils/labPrint'
import { Client } from '../../types/api'
import {
  OrderRow,
  WorkflowStatus,
  getCaseSpecs,
  getDentalCategory,
  parseCaseDescription,
} from './caseHelpers'

interface CaseDetailModalProps {
  viewingCase: OrderRow | null
  clients: Client[]
  clientName: (clientID: number) => string
  getWorkflowStatus: (order: OrderRow) => WorkflowStatus
  updatingStatus: boolean
  onClose: () => void
  onApprove: (order: OrderRow) => void
  onDecline: (order: OrderRow) => void
  onMarkCompleted: (order: OrderRow) => void
}

export const CaseDetailModal: React.FC<CaseDetailModalProps> = ({
  viewingCase,
  clients,
  clientName,
  getWorkflowStatus,
  updatingStatus,
  onClose,
  onApprove,
  onDecline,
  onMarkCompleted,
}) => {
  const { c, fonts } = useDesign()

  return (
    <Dialog
      open={Boolean(viewingCase)}
      onClose={onClose}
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
          borderRadius: { xs: '20px 20px 0 0', sm: '18px' },
          border: `1px solid ${c.borderStrong}`,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundImage: 'none',
        },
      }}
    >
      {viewingCase &&
        (() => {
          const parsed = parseCaseDescription(viewingCase.jobOrderDescription)
          const wfStatus = getWorkflowStatus(viewingCase)
          const meta = getStatusMeta(wfStatus)
          const specsName = getCaseSpecs(viewingCase)
          const dentalCategory = getDentalCategory(specsName)
          const physicalItems: string[] = Array.isArray(parsed.items)
            ? parsed.items
            : []
          const client = clients.find(
            (cl) => cl.clientID === viewingCase.clientID,
          )
          const clinicTitle = clientName(viewingCase.clientID)
          const contactStr = parsed.contact || client?.contactInfo || ''

          const cleanProductTitle = parsed.type?.trim()
            ? parsed.type.trim()
            : specsName.replace(/\s*\([^)]*\)\s*$/, '').trim() ||
              'Dental Restoration'

          const cleanShade = (parsed.shade || '')
            .replace(/^\d+\s*(units?|unit)?\s*[-–—:]*\s*/i, '')
            .trim()

          const notesText =
            parsed.remarks?.trim() ||
            (viewingCase.remarks && !viewingCase.remarks.includes('|')
              ? viewingCase.remarks.trim()
              : '') ||
            (viewingCase.note && !viewingCase.note.includes('|')
              ? viewingCase.note.trim()
              : '') ||
            'No special clinical instructions provided.'

          const formattedDueDate = viewingCase.dueDate
            ? new Date(viewingCase.dueDate).toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : 'Not scheduled'

          const formattedIntakeDate = viewingCase.dateAdded
            ? new Date(viewingCase.dateAdded).toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : 'Recorded'

          const stagePct =
            wfStatus === 'completed' || wfStatus === 'declined'
              ? 100
              : wfStatus === 'in progress'
                ? 60
                : 25

          return (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                maxHeight: 'inherit',
              }}
            >
              <Box
                sx={{
                  px: { xs: 2, sm: 3 },
                  py: 2,
                  borderBottom: `1px solid ${c.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexShrink: 0,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'wrap',
                    minWidth: 0,
                  }}
                >
                  <Box
                    sx={{
                      fontSize: '1.15rem',
                      fontWeight: 800,
                      color: c.text,
                      fontFamily: fonts.display,
                    }}
                  >
                    Case #{viewingCase.jobOrderID} •{' '}
                    {viewingCase.patientName || 'Anonymous'}
                  </Box>
                  <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    flexShrink: 0,
                  }}
                >
                  {wfStatus === 'completed' && (
                    <Button
                      variant="ghost"
                      size="md"
                      onClick={() => {
                        const specs = parseOrderSpecs(
                          viewingCase.jobOrderDescription,
                        )
                        printCaseReport({
                          jobOrderID: viewingCase.jobOrderID,
                          patientName: viewingCase.patientName,
                          clinicName: clinicTitle,
                          contact: contactStr,
                          statusLabel: meta.label,
                          dateReceived: formattedIntakeDate,
                          dueDate: formattedDueDate,
                          restoration: cleanProductTitle,
                          category: dentalCategory,
                          quantity: viewingCase.jobOrderQuantity || 1,
                          shade: cleanShade,
                          physicalItems,
                          clinicalNotes: notesText,
                          encodedBy: parsed.encodedBy,
                          facialForm: specs.facialForm,
                          gender: specs.gender,
                          age: specs.age,
                          workMode: specs.workMode,
                        })
                      }}
                      aria-label="Print case report"
                    >
                      <Printer size={15} />
                      <span>Print Report</span>
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close case view"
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
              </Box>

              <Box
                sx={{
                  flex: 1,
                  overflowY: 'auto',
                  p: { xs: 2, sm: 3 },
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '18px',
                }}
              >
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1.4fr 1fr 1fr' },
                    gap: '12px',
                    p: '14px 16px',
                    borderRadius: '12px',
                    bgcolor: c.surfaceAlt,
                    border: `1px solid ${c.border}`,
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: c.textMute,
                        textTransform: 'uppercase',
                      }}
                    >
                      Clinic / Dentist
                    </Box>
                    <Box
                      sx={{
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        color: c.text,
                        mt: '2px',
                      }}
                    >
                      {clinicTitle}
                    </Box>
                    {contactStr && (
                      <Box
                        sx={{
                          fontSize: '0.78rem',
                          color: c.textSoft,
                          mt: '1px',
                        }}
                      >
                        {contactStr}
                      </Box>
                    )}
                  </Box>

                  <Box>
                    <Box
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: c.textMute,
                        textTransform: 'uppercase',
                      }}
                    >
                      Date Received
                    </Box>
                    <Box
                      sx={{
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: c.text,
                        mt: '2px',
                      }}
                    >
                      {formattedIntakeDate}
                    </Box>
                  </Box>

                  <Box>
                    <Box
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: c.textMute,
                        textTransform: 'uppercase',
                      }}
                    >
                      Target Due Date
                    </Box>
                    <Box
                      sx={{
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        color: c.primary,
                        mt: '2px',
                      }}
                    >
                      {formattedDueDate}
                    </Box>
                  </Box>
                </Box>

                <Box
                  sx={{
                    p: '16px',
                    borderRadius: '12px',
                    border: `1px solid ${c.border}`,
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: '14px 20px',
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: c.textMute,
                        textTransform: 'uppercase',
                      }}
                    >
                      Restoration
                    </Box>
                    <Box
                      sx={{
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        color: c.text,
                        mt: '2px',
                      }}
                    >
                      {cleanProductTitle}
                    </Box>
                  </Box>

                  <Box>
                    <Box
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: c.textMute,
                        textTransform: 'uppercase',
                      }}
                    >
                      Category &amp; Shade
                    </Box>
                    <Box
                      sx={{
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: c.text,
                        mt: '2px',
                      }}
                    >
                      {dentalCategory} • {viewingCase.jobOrderQuantity || 1}{' '}
                      Unit(s)
                      {cleanShade ? ` • ${cleanShade}` : ''}
                    </Box>
                  </Box>

                  <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
                    <Box
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: c.textMute,
                        textTransform: 'uppercase',
                        mb: '4px',
                      }}
                    >
                      Clinical Notes
                    </Box>
                    <Box
                      sx={{ fontSize: '0.88rem', color: c.text, lineHeight: 1.5 }}
                    >
                      {notesText}
                    </Box>
                  </Box>

                  {physicalItems.length > 0 && (
                    <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
                      <Box
                        sx={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          color: c.textMute,
                          textTransform: 'uppercase',
                          mb: '6px',
                        }}
                      >
                        Physical Materials Included
                      </Box>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {physicalItems.map((item, idx) => (
                          <span
                            key={idx}
                            style={{
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              color: c.text,
                              backgroundColor: c.surfaceAlt,
                              border: `1px solid ${c.border}`,
                              padding: '3px 9px',
                              borderRadius: '6px',
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>

                <Box
                  sx={{
                    p: '12px 16px',
                    borderRadius: '12px',
                    bgcolor: c.surfaceAlt,
                    border: `1px solid ${c.border}`,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: c.text,
                      mb: '6px',
                    }}
                  >
                    <span>Workflow Stage: {meta.label}</span>
                    <span style={{ color: c.textSoft }}>{stagePct}%</span>
                  </Box>
                  <Box
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: c.border,
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        width: `${stagePct}%`,
                        height: '100%',
                        bgcolor:
                          wfStatus === 'declined'
                            ? '#ef4444'
                            : wfStatus === 'completed'
                              ? '#10b981'
                              : c.primary,
                      }}
                    />
                  </Box>
                </Box>
              </Box>

              <Box
                sx={{
                  px: { xs: 2, sm: 3 },
                  py: 1.75,
                  borderTop: `1px solid ${c.border}`,
                  bgcolor: c.surfaceAlt,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '10px',
                  flexShrink: 0,
                }}
              >
                <Box sx={{ display: 'flex', gap: '8px' }}>
                  {wfStatus !== 'declined' ? (
                    <Button
                      variant="danger"
                      size="md"
                      disabled={updatingStatus}
                      onClick={() => onDecline(viewingCase)}
                      style={{ minHeight: '44px' }}
                    >
                      <XCircle size={15} />
                      <span>Decline</span>
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="md"
                      disabled={updatingStatus}
                      onClick={() => onApprove(viewingCase)}
                      style={{ minHeight: '44px' }}
                    >
                      <CheckCircle2 size={15} />
                      <span>Re-Open Case</span>
                    </Button>
                  )}
                </Box>

                <Box sx={{ display: 'flex', gap: '8px' }}>
                  {wfStatus === 'needs review' && (
                    <Button
                      variant="primary"
                      size="md"
                      disabled={updatingStatus}
                      onClick={() => onApprove(viewingCase)}
                      style={{ minHeight: '44px' }}
                    >
                      <CheckCircle2 size={16} />
                      <span>Approve &amp; Start Production</span>
                    </Button>
                  )}
                  {wfStatus === 'in progress' && (
                    <Button
                      variant="primary"
                      size="md"
                      disabled={updatingStatus}
                      onClick={() => onMarkCompleted(viewingCase)}
                      style={{ minHeight: '44px' }}
                    >
                      <CheckCircle2 size={16} />
                      <span>Mark Completed</span>
                    </Button>
                  )}
                </Box>
              </Box>
            </Box>
          )
        })()}
    </Dialog>
  )
}
