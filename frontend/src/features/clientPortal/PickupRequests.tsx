import React, { useState } from 'react'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  Truck,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Package,
  CheckCircle2,
  AlertCircle,
  X,
  Phone,
} from 'lucide-react'
import { Button, Card, StatusPill, Field } from '../../shared/ui'
import { useDesign } from '../../theme/design'

export interface PickupRecordItem {
  id: string
  clinicName: string
  address: string
  contactPhone: string
  date: string
  timeSlot: string
  items: string[]
  boxCount: number
  instructions?: string
  status: 'requested' | 'rider_assigned' | 'in_transit' | 'received_at_lab'
  riderName?: string
  riderPhone?: string
}

const DEFAULT_PICKUPS: PickupRecordItem[] = [
  {
    id: 'PU-801',
    clinicName: 'Smile Dental Care - Makati',
    address: 'Unit 402 Medical Plaza, Amorsolo St., Legaspi Village, Makati',
    contactPhone: '+63 917 123 4567',
    date: 'Today, Nov 4',
    timeSlot: 'Morning (9:00 AM - 12:00 PM)',
    items: ['2x Alginate Impressions', '1x Bite Wax Rim'],
    boxCount: 2,
    instructions: 'Please call reception upon arriving at lobby.',
    status: 'rider_assigned',
    riderName: 'Kuya Ronald (Motorcycle Rider)',
    riderPhone: '+63 918 888 1234',
  },
  {
    id: 'PU-798',
    clinicName: 'Smile Dental Care - BGC',
    address: '3F Bonifacio High Street South, Taguig',
    contactPhone: '+63 917 999 8888',
    date: 'Nov 3, 2026',
    timeSlot: 'Afternoon (1:00 PM - 5:00 PM)',
    items: ['1x Semi-Adjustable Articulator', 'Stone Upper/Lower Casts'],
    boxCount: 1,
    status: 'received_at_lab',
    riderName: 'Kuya Jobert',
  },
]

export const PickupRequests: React.FC = () => {
  const { c, fonts } = useDesign()
  const [pickups, setPickups] = useState<PickupRecordItem[]>(DEFAULT_PICKUPS)
  const [openModal, setOpenModal] = useState(false)

  // Modal Form State
  const [clinicName, setClinicName] = useState('Smile Dental Care')
  const [address, setAddress] = useState('Unit 402 Medical Plaza, Makati')
  const [contactPhone, setContactPhone] = useState('+63 917 123 4567')
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [timeSlot, setTimeSlot] = useState('Morning (9:00 AM - 12:00 PM)')
  const [boxCount, setBoxCount] = useState(1)
  const [selectedItems, setSelectedItems] = useState<string[]>(['Silicone / Alginate Impressions'])
  const [instructions, setInstructions] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const toggleItem = (item: string) => {
    if (selectedItems.includes(item)) {
      setSelectedItems(selectedItems.filter((i) => i !== item))
    } else {
      setSelectedItems([...selectedItems, item])
    }
  }

  const handleCreatePickup = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    setTimeout(() => {
      const newRecord: PickupRecordItem = {
        id: `PU-${Math.floor(800 + Math.random() * 200)}`,
        clinicName,
        address,
        contactPhone,
        date,
        timeSlot,
        items: selectedItems.length > 0 ? selectedItems : ['Dental Impression Package'],
        boxCount,
        instructions: instructions.trim() || undefined,
        status: 'requested',
      }

      setPickups([newRecord, ...pickups])
      setSubmitting(false)
      setOpenModal(false)
      setInstructions('')
    }, 400)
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
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {pickups.map((p) => {
          const isDone = p.status === 'received_at_lab'
          const isInTransit = p.status === 'in_transit' || p.status === 'rider_assigned'

          return (
            <Box
              key={p.id}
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
                    <Box sx={{ fontWeight: 700, fontSize: '1.02rem', color: c.text }}>
                      {p.id} • {p.clinicName}
                    </Box>
                    <Box sx={{ fontSize: '0.8rem', color: c.textSoft, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={13} /> {p.date} • <Clock size={13} /> {p.timeSlot}
                    </Box>
                  </Box>
                </Box>

                <StatusPill tone={isDone ? 'success' : isInTransit ? 'info' : 'warning'}>
                  {p.status === 'received_at_lab'
                    ? 'RECEIVED AT LAB'
                    : p.status === 'rider_assigned'
                      ? 'RIDER DISPATCHED'
                      : p.status.toUpperCase()}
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
              <Field label="Clinic Branch Name" required>
                <input
                  type="text"
                  className="hjm-input"
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  required
                />
              </Field>

              <Field label="Pickup Street Address" required>
                <input
                  type="text"
                  className="hjm-input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </Field>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Field label="Preferred Date" required>
                  <input
                    type="date"
                    className="hjm-input"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </Field>

                <Field label="Time Window" required>
                  <select
                    className="hjm-input"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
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
                    onChange={(e) => setBoxCount(Number(e.target.value) || 1)}
                  />
                </Field>

                <Field label="Contact Phone #">
                  <input
                    type="tel"
                    className="hjm-input"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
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
                  onChange={(e) => setInstructions(e.target.value)}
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

