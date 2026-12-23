import React, { useState, useEffect, useCallback } from 'react'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  Truck,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Package,
  X,
  Phone,
} from 'lucide-react'
import { Button, StatusPill, Field } from '../../shared/ui'
import DraftBanner from '../../shared/components/DraftBanner'
import { useFormDraft, useOnlineStatus } from '../../shared/hooks'
import { useAuth } from '../../context/AuthContext'
import { useDesign } from '../../theme/design'
import { api } from '../../services/axiosInstance'
import { useEventStream } from '../../hooks/useEventStream'
import { JobOrder } from '../../types/api'
import { formatShortDate } from '../../shared/utils/dateUtils'

export interface PickupRecordItem {
  pickupID: number
  clientID: number
  jobOrderID?: number | null
  clinicName: string
  address: string
  contactPhone?: string | null
  pickupDate: string
  timeSlot: string
  items: string[]
  boxCount: number
  instructions?: string | null
  status: 'requested' | 'rider_assigned' | 'in_transit' | 'received_at_lab' | 'cancelled'
  riderName?: string | null
  riderPhone?: string | null
}

export interface PickupRequestsProps {
  cases?: JobOrder[]
  initialCaseId?: number | null
  onClearInitialCase?: () => void
}

interface PickupDraftState {
  jobOrderID: number | ''
  clinicName: string
  address: string
  contactPhone: string
  date: string
  timeSlot: string
  boxCount: number
  selectedItems: string[]
  instructions: string
}

const createInitialPickup = (defaultClinic = ''): PickupDraftState => ({
  jobOrderID: '',
  clinicName: defaultClinic || 'Smile Dental Care',
  address: 'Unit 402 Medical Plaza, Makati',
  contactPhone: '+63 917 123 4567',
  date: new Date().toISOString().split('T')[0],
  timeSlot: 'Morning (9:00 AM - 12:00 PM)',
  boxCount: 1,
  selectedItems: ['Silicone / Alginate Impressions'],
  instructions: '',
})

export const PickupRequests: React.FC<PickupRequestsProps> = ({
  cases = [],
  initialCaseId = null,
  onClearInitialCase,
}) => {
  const { c, fonts } = useDesign()
  const { user } = useAuth()
  const isOnline = useOnlineStatus()
  const userId = (user as any)?.userID || (user as any)?.id
  const [pickups, setPickups] = useState<PickupRecordItem[]>([])
  const [openModal, setOpenModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const {
    value: draft,
    setValue: setDraft,
    restoredFromDraft,
    lastSavedAt,
    clearDraft,
  } = useFormDraft<PickupDraftState>(
    'client_pickup_request',
    () => createInitialPickup((user as any)?.fullName || ''),
    { userId }
  )

  const {
    jobOrderID,
    clinicName,
    address,
    contactPhone,
    date,
    timeSlot,
    boxCount,
    selectedItems,
    instructions,
  } = draft

  const fetchPickups = useCallback(async () => {
    try {
      const res = await api.get('/pickups')
      const rows = res.data?.data || res.data || []
      if (Array.isArray(rows)) setPickups(rows)
    } catch {
      // Handled by auth interceptor / empty state
    }
  }, [])

  useEffect(() => {
    fetchPickups()
  }, [fetchPickups])

  useEventStream(() => {
    fetchPickups()
  })

  useEffect(() => {
    if (initialCaseId) {
      setDraft((prev) => ({ ...prev, jobOrderID: initialCaseId }))
      setOpenModal(true)
      onClearInitialCase?.()
    }
  }, [initialCaseId, onClearInitialCase, setDraft])

  const toggleItem = (item: string) => {
    setDraft((prev) => ({
      ...prev,
      selectedItems: prev.selectedItems.includes(item)
        ? prev.selectedItems.filter((i) => i !== item)
        : [...prev.selectedItems, item],
    }))
  }

  const handleCreatePickup = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setSubmitting(true)

    try {
      const res = await api.post('/pickups', {
        jobOrderID: jobOrderID ? Number(jobOrderID) : null,
        clinicName: clinicName.trim(),
        address: address.trim(),
        contactPhone: contactPhone.trim() || null,
        pickupDate: date,
        timeSlot,
        items: selectedItems.length > 0 ? selectedItems : ['Dental Impression Package'],
        boxCount,
        instructions: instructions.trim() || null,
      })

      const created = res.data?.data || res.data
      if (created) setPickups((prev) => [created, ...prev])
      setOpenModal(false)
      clearDraft(createInitialPickup((user as any)?.fullName || ''))
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.error?.message ||
          err?.response?.data?.message ||
          'Failed to schedule pick-up. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Banner */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
          bgcolor: c.surface,
          p: '20px 24px',
          borderRadius: '16px',
          border: `1px solid ${c.border}`,
          boxShadow: c.shadow,
        }}
      >
        <Box>
          <Box sx={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: fonts.display, color: c.text }}>
            Physical Pick-up Logistics
          </Box>
          <Box sx={{ fontSize: '0.86rem', color: c.textSoft, marginTop: '2px' }}>
            Schedule lab messenger pick-up for physical impression trays, stone models, and articulators
          </Box>
        </Box>

        <Button
          variant="primary"
          icon={<Plus size={18} />}
          onClick={() => setOpenModal(true)}
        >
          Request Physical Pick-up
        </Button>
      </Box>

      {/* Active Pickups List */}
      {pickups.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            p: '48px 24px',
            bgcolor: c.surface,
            borderRadius: '16px',
            border: `1px solid ${c.border}`,
          }}
        >
          <Truck size={38} style={{ color: c.textMute, margin: '0 auto 10px' }} />
          <Box sx={{ fontSize: '1rem', fontWeight: 600, color: c.text }}>
            No physical pick-ups scheduled yet
          </Box>
          <Box sx={{ fontSize: '0.84rem', color: c.textSoft, mt: '4px' }}>
            Request a lab messenger whenever you have physical impressions or stone models for pick-up.
          </Box>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {pickups.map((p) => {
            const isDone = p.status === 'received_at_lab'
            const isInTransit = p.status === 'in_transit' || p.status === 'rider_assigned'
            const formattedDate = formatShortDate(p.pickupDate, '')

            return (
              <Box
                key={p.pickupID}
                sx={{
                  bgcolor: c.surface,
                  border: `1px solid ${c.border}`,
                  borderRadius: '16px',
                  p: '20px 24px',
                  boxShadow: c.shadow,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: '10px',
                        bgcolor: isDone ? `${c.success}20` : `${c.primary}20`,
                        color: isDone ? c.success : c.primary,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Truck size={20} />
                    </Box>
                    <Box>
                      <Box sx={{ fontWeight: 700, fontSize: '1.02rem', color: c.text, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span>PU-{p.pickupID} • {p.clinicName}</span>
                        {p.jobOrderID && (
                          <span
                            style={{
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              color: c.primary,
                              backgroundColor: `${c.primary}18`,
                              padding: '2px 8px',
                              borderRadius: '6px',
                            }}
                          >
                            Case #{p.jobOrderID}
                          </span>
                        )}
                      </Box>
                      <Box sx={{ fontSize: '0.8rem', color: c.textSoft, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={13} /> {formattedDate} • <Clock size={13} /> {p.timeSlot}
                      </Box>
                    </Box>
                  </Box>

                  <StatusPill tone={isDone ? 'success' : isInTransit ? 'info' : 'warning'}>
                    {p.status === 'received_at_lab'
                      ? 'RECEIVED AT LAB'
                      : p.status === 'rider_assigned'
                        ? 'RIDER DISPATCHED'
                        : p.status.replace(/_/g, ' ').toUpperCase()}
                  </StatusPill>
                </Box>

              {/* Items & Address details */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' },
                  gap: '12px',
                  bgcolor: c.surfaceAlt,
                  p: '14px 16px',
                  borderRadius: '12px',
                  border: `1px solid ${c.border}`,
                  fontSize: '0.85rem',
                }}
              >
                <div>
                  <div style={{ color: c.textMute, fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                    Pickup Location & Contact
                  </div>
                  <div style={{ color: c.text, display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                    <MapPin size={15} style={{ flexShrink: 0, marginTop: '2px', color: c.primary }} />
                    {p.address}
                  </div>
                  <div style={{ color: c.textSoft, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={13} /> {p.contactPhone}
                  </div>
                </div>

                <div>
                  <div style={{ color: c.textMute, fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                    Packages & Contents
                  </div>
                  <div style={{ color: c.text, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Package size={15} style={{ color: c.primary }} />
                    <strong>{p.boxCount} Box(es)</strong>: {p.items.join(', ')}
                  </div>
                  {p.riderName && (
                    <div style={{ color: c.info, marginTop: '4px', fontWeight: 600 }}>
                      Assigned Rider: {p.riderName} {p.riderPhone ? `(${p.riderPhone})` : ''}
                    </div>
                  )}
                </div>
              </Box>
            </Box>
          )
        })}
        </Box>
      )}

      {/* Request Modal */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="sm"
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
        <DialogContent sx={{ p: '24px' }}>
          <form onSubmit={handleCreatePickup}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: '14px', borderBottom: `1px solid ${c.border}`, mb: '18px' }}>
              <Box sx={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: fonts.display, color: c.text }}>
                Schedule Lab Pick-up
              </Box>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                style={{ border: 'none', background: 'none', color: c.textSoft, cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <DraftBanner
                isOnline={isOnline}
                restoredFromDraft={restoredFromDraft}
                lastSavedAt={lastSavedAt}
                onDiscard={() => clearDraft(createInitialPickup((user as any)?.fullName || ''))}
              />

              {errorMsg && (
                <Box
                  role="alert"
                  sx={{
                    p: '10px 14px',
                    borderRadius: '8px',
                    bgcolor: `${c.danger}18`,
                    border: `1px solid ${c.danger}`,
                    color: c.danger,
                    fontSize: '0.84rem',
                    fontWeight: 600,
                  }}
                >
                  {errorMsg}
                </Box>
              )}

              {(() => {
                const eligibleCases = cases.filter((jo) =>
                  ['new', 'needs-review', 'needs review'].includes(
                    String(jo.jobOrderStatus || '').toLowerCase()
                  )
                )
                return eligibleCases.length > 0 ? (
                  <Field label="Link to Existing Case (Optional)">
                    <select
                      className="hjm-input"
                      value={jobOrderID}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          jobOrderID: e.target.value ? Number(e.target.value) : '',
                        }))
                      }
                    >
                      <option value="">-- General Clinic Pick-up --</option>
                      {eligibleCases.map((jo) => (
                        <option key={jo.jobOrderID} value={jo.jobOrderID}>
                          Case #{jo.jobOrderID} • {jo.patientName || 'Patient'}
                        </option>
                      ))}
                    </select>
                  </Field>
                ) : null
              })()}

              <Field label="Clinic Branch Name" required>
                <input
                  type="text"
                  className="hjm-input"
                  value={clinicName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, clinicName: e.target.value }))}
                  required
                />
              </Field>

              <Field label="Pickup Street Address" required>
                <input
                  type="text"
                  className="hjm-input"
                  value={address}
                  onChange={(e) => setDraft((prev) => ({ ...prev, address: e.target.value }))}
                  required
                />
              </Field>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Field label="Preferred Date" required>
                  <input
                    type="date"
                    className="hjm-input"
                    value={date}
                    onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))}
                    required
                  />
                </Field>

                <Field label="Time Window" required>
                  <select
                    className="hjm-input"
                    value={timeSlot}
                    onChange={(e) => setDraft((prev) => ({ ...prev, timeSlot: e.target.value }))}
                  >
                    <option value="Morning (9:00 AM - 12:00 PM)">Morning (9AM - 12PM)</option>
                    <option value="Afternoon (1:00 PM - 5:00 PM)">Afternoon (1PM - 5PM)</option>
                    <option value="Rush Express (Within 2 Hours)">Rush Express (2 Hours)</option>
                  </select>
                </Field>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Field label="Number of Boxes/Pans" required>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    className="hjm-input"
                    value={boxCount}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, boxCount: Number(e.target.value) || 1 }))
                    }
                  />
                </Field>

                <Field label="Contact Phone #">
                  <input
                    type="tel"
                    className="hjm-input"
                    value={contactPhone}
                    onChange={(e) => setDraft((prev) => ({ ...prev, contactPhone: e.target.value }))}
                  />
                </Field>
              </Box>

              {/* Items in package */}
              <div>
                <label className="hjm-label">Package Contents</label>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px', mt: '4px' }}>
                  {[
                    'Silicone / Alginate Impressions',
                    'Stone Plaster Casts',
                    'Wax Bite Registration',
                    'Articulator',
                    'Shade Guide',
                  ].map((item) => {
                    const checked = selectedItems.includes(item)
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(item)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: checked ? `2px solid ${c.primary}` : `1px solid ${c.border}`,
                          backgroundColor: checked ? `${c.primary}22` : c.surfaceAlt,
                          color: checked ? c.primary : c.text,
                          fontSize: '0.8rem',
                          fontWeight: checked ? 700 : 500,
                          cursor: 'pointer',
                        }}
                      >
                        {checked ? '✓ ' : '+ '}
                        {item}
                      </button>
                    )
                  })}
                </Box>
              </div>

              <Field label="Instructions for Messenger">
                <input
                  type="text"
                  className="hjm-input"
                  placeholder="e.g. Look for Nurse Bea; ring doorbell at 2nd flr"
                  value={instructions}
                  onChange={(e) => setDraft((prev) => ({ ...prev, instructions: e.target.value }))}
                />
              </Field>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', pt: '10px' }}>
                <Button variant="ghost" onClick={() => setOpenModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={submitting}>
                  Confirm & Dispatch Rider
                </Button>
              </Box>
            </Box>
          </form>
        </DialogContent>
      </Dialog>
    </Box>
  )
}

