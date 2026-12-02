import React, { useState, useEffect } from 'react'
import { Box } from '@mui/material'
import { User, Sparkles, Send, RotateCcw } from 'lucide-react'
import { Button, Card, Field, ConfirmDialog } from '../../shared/ui'
import DraftBanner from '../../shared/components/DraftBanner'
import {
  useFormDraft,
  useOnlineStatus,
  useOfflineOutbox,
  isNetworkError,
} from '../../shared/hooks'
import { useDesign } from '../../theme/design'
import { useAuth } from '../../context/AuthContext'
import { clientService, jobOrderService } from '../../services'
import { ToothChartSelector } from './ToothChartSelector'

export interface DigitalRxFormProps {
  onSuccess?: (newOrder: any) => void
  onCancel?: () => void
}

const RESTORATION_TYPES = [
  { id: 'zirconia_ml', name: 'Zirconia 3D Multi-Layer Crown', category: 'Fixed Prosthodontics', days: 5 },
  { id: 'zirconia_solid', name: 'Full Contour Solid Zirconia', category: 'Fixed Prosthodontics', days: 5 },
  { id: 'emax_press', name: 'IPS e.max Press Crown / Veneer', category: 'Fixed Prosthodontics', days: 5 },
  { id: 'pfm', name: 'Porcelain-Fused-to-Metal (PFM)', category: 'Fixed Prosthodontics', days: 5 },
  { id: 'implant_crown', name: 'Screw-Retained Implant Crown', category: 'Implantology', days: 7 },
  { id: 'acrylic_denture', name: 'Complete Acrylic Denture (Upper/Lower)', category: 'Removable Prosthetics', days: 7 },
  { id: 'valplast', name: 'Flexible Partial Denture (Valplast)', category: 'Removable Prosthetics', days: 7 },
  { id: 'cast_partial', name: 'Cast Partial Denture (Vitallium / Co-Cr)', category: 'Removable Prosthetics', days: 8 },
  { id: 'nightguard', name: 'Hard/Soft Dual Laminate Nightguard', category: 'Appliances & Ortho', days: 3 },
  { id: 'hawley', name: 'Orthodontic Retainer (Hawley / Essix)', category: 'Appliances & Ortho', days: 3 },
]

const VITA_SHADES = [
  'A1', 'A2', 'A3', 'A3.5', 'A4',
  'B1', 'B2', 'B3', 'B4',
  'C1', 'C2', 'C3', 'C4',
  'D2', 'D3', 'D4',
  'BL1', 'BL2', 'BL3', 'BL4',
]

const PHYSICAL_ITEMS = [
  'Alginate / Silicone Impression',
  'Stone Model / Cast',
  'Bite Wax Rim',
  'Articulator',
  'Shade Tab',
]

const computeDueDate = (days: number): string => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

interface RxDraftState {
  selectedClientId: number | ''
  patientName: string
  restorationType: string
  selectedTeeth: number[]
  quantity: number
  dueDate: string
  bodyShade: string
  translucency: string
  physicalItemsList: string[]
  clinicalNotes: string
}

const createInitialRx = (lockedClientId?: number): RxDraftState => ({
  selectedClientId: lockedClientId || '',
  patientName: '',
  restorationType: RESTORATION_TYPES[0].name,
  selectedTeeth: [11],
  quantity: 1,
  dueDate: computeDueDate(RESTORATION_TYPES[0].days),
  bodyShade: 'A2',
  translucency: 'High Translucency (HT)',
  physicalItemsList: [],
  clinicalNotes: '',
})

export const DigitalRxForm: React.FC<DigitalRxFormProps> = ({ onSuccess, onCancel }) => {
  const { c } = useDesign()
  const { user } = useAuth()
  const isOnline = useOnlineStatus()
  const lockedClientId = (user as any)?.clientID as number | undefined
  const userId = (user as any)?.userID || (user as any)?.id

  const [loading, setLoading] = useState(false)
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false)
  const [clients, setClients] = useState<any[]>([])
  const [errorMsg, setErrorMsg] = useState('')
  const [queuedMsg, setQueuedMsg] = useState('')

  const {
    pendingCount,
    syncing,
    enqueue,
  } = useOfflineOutbox(userId)

  const {
    value: draft,
    setValue: setDraft,
    restoredFromDraft,
    lastSavedAt,
    clearDraft,
  } = useFormDraft<RxDraftState>(
    'client_digital_rx',
    () => createInitialRx(lockedClientId),
    { userId }
  )

  const {
    selectedClientId,
    patientName,
    restorationType,
    selectedTeeth,
    quantity,
    dueDate,
    bodyShade,
    translucency,
    physicalItemsList,
    clinicalNotes,
  } = draft

  useEffect(() => {
    clientService
      .getAll()
      .then((res: any) => {
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
        setClients(list)
        if (lockedClientId) {
          setDraft((prev) =>
            prev.selectedClientId === lockedClientId
              ? prev
              : { ...prev, selectedClientId: lockedClientId }
          )
        } else if (list.length > 0 && !selectedClientId) {
          setDraft((prev) => ({ ...prev, selectedClientId: list[0].clientID }))
        }
      })
      .catch(() => {})
  }, [lockedClientId, selectedClientId, setDraft])

  const handleTeethChange = (teeth: number[]) => {
    setDraft((prev) => ({
      ...prev,
      selectedTeeth: teeth,
      quantity: teeth.length > 0 ? teeth.length : prev.quantity,
    }))
  }

  const handleRestorationChange = (name: string) => {
    const match = RESTORATION_TYPES.find((t) => t.name === name)
    setDraft((prev) => ({
      ...prev,
      restorationType: name,
      dueDate: match ? computeDueDate(match.days) : prev.dueDate,
    }))
  }

  const togglePhysicalItem = (item: string) => {
    setDraft((prev) => ({
      ...prev,
      physicalItemsList: prev.physicalItemsList.includes(item)
        ? prev.physicalItemsList.filter((i) => i !== item)
        : [...prev.physicalItemsList, item],
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setQueuedMsg('')

    if (!patientName.trim()) {
      setErrorMsg('Please enter the patient name or code.')
      return
    }
    if (selectedTeeth.length === 0) {
      setErrorMsg('Please select at least one tooth on the odontogram.')
      return
    }
    setConfirmSubmitOpen(true)
  }

  const executeSubmit = async () => {
    setConfirmSubmitOpen(false)

    const teethFormatted = selectedTeeth.map((t) => `#${t}`).join(', ')
    const encoderName = (user as any)?.fullName || (user as any)?.username || 'Client Portal'
    const descParts = [
      `Type: ${restorationType}`,
      `Units/shade: ${quantity} Unit(s) - ${bodyShade} (${teethFormatted})`,
      physicalItemsList.length > 0 ? `Items: ${physicalItemsList.join(', ')}` : '',
      `Encoded by: ${encoderName}`,
      clinicalNotes.trim() ? `Remarks: ${clinicalNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ')

    const now = new Date()
    const payload: any = {
      clientID: Number(lockedClientId || selectedClientId || clients[0]?.clientID || 1),
      patientName: patientName.trim(),
      dateAdded: now.toISOString(),
      timeAdded: now.toTimeString().split(' ')[0],
      dueDate: new Date(`${dueDate}T17:00:00`).toISOString(),
      jobOrderStatus: 'needs-review',
      jobOrderQuantity: quantity,
      jobOrderDescription: descParts,
      remarks: clinicalNotes.trim(),
      note: `Digital Rx • Teeth: ${teethFormatted} • Shade: ${bodyShade} • ${translucency}`,
    }

    if (!isOnline) {
      enqueue(payload, patientName.trim())
      clearDraft(createInitialRx(lockedClientId))
      setQueuedMsg(
        `No internet — Case for "${patientName.trim()}" queued locally and will auto-submit when back online.`
      )
      return
    }

    setLoading(true)
    try {
      const res = await jobOrderService.create(payload)
      setLoading(false)
      clearDraft(createInitialRx(lockedClientId))
      if (onSuccess) onSuccess(res?.data || res)
    } catch (err: any) {
      setLoading(false)
      if (isNetworkError(err)) {
        enqueue(payload, patientName.trim())
        clearDraft(createInitialRx(lockedClientId))
        setQueuedMsg(
          `Connection lost — Case for "${patientName.trim()}" queued locally and will auto-submit when back online.`
        )
        return
      }
      setErrorMsg(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          err.message ||
          'Failed to submit Job Order. Your draft is saved locally.',
      )
    }
  }

  const handleReset = () => {
    clearDraft(createInitialRx(lockedClientId))
    setErrorMsg('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: 1080 }}>
        <DraftBanner
          isOnline={isOnline}
          restoredFromDraft={restoredFromDraft}
          lastSavedAt={lastSavedAt}
          pendingSyncCount={pendingCount}
          syncing={syncing}
          onDiscard={handleReset}
        />

        {queuedMsg && (
          <Box
            role="status"
            sx={{
              padding: '12px 16px',
              borderRadius: '10px',
              bgcolor: `${c.warning}18`,
              border: `1px solid ${c.warning}`,
              color: c.text,
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            {queuedMsg}
          </Box>
        )}

        {errorMsg && (
          <Box
            role="alert"
            sx={{
              padding: '12px 16px',
              borderRadius: '10px',
              bgcolor: c.dangerSoft,
              border: `1px solid ${c.danger}`,
              color: c.danger,
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            {errorMsg}
          </Box>
        )}

        {/* Card 1: Patient & Restoration */}
        <Card
          title="Patient & Prescription"
          subtitle="Core case details and tooth chart"
          icon={<User size={20} />}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: '16px' }}>
              <Field label="Partner Clinic" required>
                <select
                  className="hjm-input"
                  value={lockedClientId || selectedClientId}
                  disabled={Boolean(lockedClientId)}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      selectedClientId: e.target.value ? Number(e.target.value) : '',
                    }))
                  }
                >
                  {clients.map((cli) => (
                    <option key={cli.clientID} value={cli.clientID}>
                      {cli.clientName}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Patient Name / Code" required>
                <input
                  type="text"
                  className="hjm-input"
                  placeholder="e.g. Maria Santos"
                  value={patientName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, patientName: e.target.value }))}
                  required
                />
              </Field>

              <Field label="Restoration Type" required>
                <select
                  className="hjm-input"
                  value={restorationType}
                  onChange={(e) => handleRestorationChange(e.target.value)}
                >
                  {RESTORATION_TYPES.map((type) => (
                    <option key={type.id} value={type.name}>
                      [{type.category}] {type.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '12px' }}>
                <Field label="Target Due Date" required>
                  <input
                    type="date"
                    className="hjm-input"
                    value={dueDate}
                    onChange={(e) => setDraft((prev) => ({ ...prev, dueDate: e.target.value }))}
                    required
                  />
                </Field>
                <Field label="Units">
                  <input
                    type="number"
                    min="1"
                    max="32"
                    className="hjm-input"
                    value={quantity}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, quantity: Number(e.target.value) || 1 }))
                    }
                  />
                </Field>
              </Box>
            </Box>

            <ToothChartSelector selectedTeeth={selectedTeeth} onChange={handleTeethChange} />
          </Box>
        </Card>

        {/* Card 2: Shade, Physical Materials & Clinical Notes */}
        <Card
          title="Shade & Clinical Instructions"
          subtitle="Vita shade, physical items sent, and technician notes"
          icon={<Sparkles size={20} />}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: '16px' }}>
              <Field label="Vita Classical Shade">
                <select
                  className="hjm-input"
                  value={bodyShade}
                  onChange={(e) => setDraft((prev) => ({ ...prev, bodyShade: e.target.value }))}
                >
                  {VITA_SHADES.map((shade) => (
                    <option key={shade} value={shade}>
                      Shade {shade}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Translucency">
                <select
                  className="hjm-input"
                  value={translucency}
                  onChange={(e) => setDraft((prev) => ({ ...prev, translucency: e.target.value }))}
                >
                  <option value="High Translucency (HT)">High Translucency (HT)</option>
                  <option value="Multi-Layer Gradation (ML)">Multi-Layer Gradation (ML)</option>
                  <option value="Medium Opacity (MO)">Medium Opacity (MO)</option>
                </select>
              </Field>
            </Box>

            <Field label="Physical Materials Included">
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px', pt: '4px' }}>
                {PHYSICAL_ITEMS.map((item) => {
                  const checked = physicalItemsList.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => togglePhysicalItem(item)}
                      style={{
                        minHeight: 44,
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: checked ? `2px solid ${c.primary}` : `1px solid ${c.border}`,
                        backgroundColor: checked ? c.primarySoft : c.surfaceAlt,
                        color: checked ? c.primary : c.text,
                        fontSize: '0.84rem',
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
            </Field>

            <Field label="Clinical Instructions / Technician Notes">
              <textarea
                className="hjm-input"
                rows={3}
                placeholder="e.g. Light proximal contacts; 0.5mm occlusal clearance..."
                value={clinicalNotes}
                onChange={(e) => setDraft((prev) => ({ ...prev, clinicalNotes: e.target.value }))}
              />
            </Field>
          </Box>
        </Card>

        {/* Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
          {onCancel && (
            <Button variant="ghost" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
          <Button variant="secondary" icon={<RotateCcw size={18} />} onClick={handleReset} disabled={loading}>
            Reset
          </Button>
          <Button type="submit" variant="primary" size="lg" icon={<Send size={18} />} loading={loading}>
            Submit Digital Rx
          </Button>
        </Box>
      </Box>

      <ConfirmDialog
        open={confirmSubmitOpen}
        title="Submit Digital Rx?"
        message={`Send ${restorationType} (${quantity} unit${quantity === 1 ? '' : 's'}, Shade ${bodyShade}) for ${patientName || 'patient'} to the lab?`}
        confirmLabel="Yes, Submit Rx"
        onConfirm={executeSubmit}
        onCancel={() => setConfirmSubmitOpen(false)}
      />
    </form>
  )
}
