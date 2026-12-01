import React, { useState, useEffect } from 'react'
import { Box } from '@mui/material'
import {
  FileText,
  User,
  Sparkles,
  Send,
  RotateCcw,
  Stethoscope,
} from 'lucide-react'
import { Button, Card, Field } from '../../shared/ui'
import { useDesign } from '../../theme/design'
import { useAuth } from '../../context/AuthContext'
import { clientService, jobOrderService } from '../../services'
import { ToothChartSelector } from './ToothChartSelector'
import { ShadeSelector, ShadeSpecs } from './ShadeSelector'
import { FileUploadZone, AttachedFile } from './FileUploadZone'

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

const computeDueDate = (days: number): string => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

export const DigitalRxForm: React.FC<DigitalRxFormProps> = ({ onSuccess, onCancel }) => {
  const { c } = useDesign()
  const { user } = useAuth()
  const lockedClientId = (user as any)?.clientID as number | undefined
  const [loading, setLoading] = useState(false)
  const [clients, setClients] = useState<any[]>([])
  const [selectedClientId, setSelectedClientId] = useState<number | ''>(lockedClientId || '')

  // Form State
  const [patientName, setPatientName] = useState('')
  const [patientAge, setPatientAge] = useState('')
  const [patientGender, setPatientGender] = useState<'Male' | 'Female' | 'Other'>('Male')
  const [restorationType, setRestorationType] = useState(RESTORATION_TYPES[0].name)
  const [selectedTeeth, setSelectedTeeth] = useState<number[]>([11])
  const [quantity, setQuantity] = useState(1)
  const [dueDate, setDueDate] = useState(() => computeDueDate(RESTORATION_TYPES[0].days))
  const [shadeSpecs, setShadeSpecs] = useState<ShadeSpecs>({
    shadeGuide: 'VITA Classical',
    bodyShade: 'A2',
    stumpShade: 'None',
    translucency: 'High Translucency (HT)',
    glazeTexture: 'Natural Satin Glaze',
  })
  const [files, setFiles] = useState<AttachedFile[]>([])
  const [clinicalNotes, setClinicalNotes] = useState('')
  const [hasPhysicalItems, setHasPhysicalItems] = useState(false)
  const [physicalItemsList, setPhysicalItemsList] = useState<string[]>([])
  const [errorMsg, setErrorMsg] = useState('')

  // Load clients / dentists (lock to logged-in client when present)
  useEffect(() => {
    clientService
      .getAll()
      .then((res: any) => {
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
        setClients(list)
        if (lockedClientId) {
          setSelectedClientId(lockedClientId)
        } else if (list.length > 0) {
          setSelectedClientId(list[0].clientID)
        }
      })
      .catch(() => {})
  }, [lockedClientId])

  const handleRestorationChange = (name: string) => {
    setRestorationType(name)
    const match = RESTORATION_TYPES.find((t) => t.name === name)
    if (match) setDueDate(computeDueDate(match.days))
  }

  // Auto-update quantity based on selected teeth
  useEffect(() => {
    if (selectedTeeth.length > 0) {
      setQuantity(selectedTeeth.length)
    }
  }, [selectedTeeth])

  const togglePhysicalItem = (item: string) => {
    if (physicalItemsList.includes(item)) {
      setPhysicalItemsList(physicalItemsList.filter((i) => i !== item))
    } else {
      setPhysicalItemsList([...physicalItemsList, item])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!patientName.trim()) {
      setErrorMsg('Please enter the patient name or ID.')
      return
    }
    if (selectedTeeth.length === 0) {
      setErrorMsg('Please select at least one tooth on the odontogram.')
      return
    }

    setLoading(true)
    try {
      const teethFormatted = selectedTeeth.map((t) => `#${t}`).join(', ')
      const shadeLabel = `${quantity} Unit(s) - ${shadeSpecs.bodyShade} (${teethFormatted})`
      const encoderName = (user as any)?.fullName || (user as any)?.username || 'Client Portal'
      const descParts = [
        `Type: ${restorationType}`,
        `Units/shade: ${shadeLabel}`,
        hasPhysicalItems && physicalItemsList.length > 0
          ? `Items: ${physicalItemsList.join(', ')}`
          : '',
        `Encoded by: ${encoderName}`,
        files.length > 0 ? `Files: ${files.map((f) => f.name).join(', ')}` : '',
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
        note: `Digital Rx • Teeth: ${teethFormatted} • Shade: ${shadeSpecs.bodyShade} • ${shadeSpecs.translucency}`,
      }

      const res = await jobOrderService.create(payload)
      setLoading(false)
      if (onSuccess) {
        onSuccess(res?.data || res)
      }
    } catch (err: any) {
      setLoading(false)
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to submit Job Order.')
    }
  }

  const handleReset = () => {
    setPatientName('')
    setPatientAge('')
    setSelectedTeeth([11])
    setClinicalNotes('')
    setFiles([])
    setErrorMsg('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {errorMsg && (
          <Box
            sx={{
              padding: '12px 16px',
              borderRadius: '10px',
              bgcolor: `${c.danger}18`,
              border: `1px solid ${c.danger}`,
              color: c.danger,
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            {errorMsg}
          </Box>
        )}

        {/* Section 1: Clinic & Patient Demographics */}
        <Card
          title="Patient & Prescription Details"
          subtitle="Record patient identification and selecting dentist"
          icon={<User size={22} />}
        >
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: '16px' }}>
            <Field label="Dentist / Partner Clinic" required>
              <select
                className="hjm-input"
                value={lockedClientId || selectedClientId}
                disabled={Boolean(lockedClientId)}
                onChange={(e) => setSelectedClientId(e.target.value ? Number(e.target.value) : '')}
              >
                {clients.map((cli) => (
                  <option key={cli.clientID} value={cli.clientID}>
                    {cli.clientName} {cli.contactInfo ? `(${cli.contactInfo})` : ''}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Patient Full Name / Code" required hint="Used on physical lab pan and invoice">
              <input
                type="text"
                className="hjm-input"
                placeholder="e.g. Maria Santos (or PT-8491)"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
              />
            </Field>

            <Field label="Target Due / Fitting Date" required hint="Standard turnaround is 3-5 business days">
              <input
                type="date"
                className="hjm-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </Field>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Field label="Patient Age">
                <input
                  type="number"
                  className="hjm-input"
                  placeholder="e.g. 34"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                />
              </Field>
              <Field label="Gender">
                <select
                  className="hjm-input"
                  value={patientGender}
                  onChange={(e) => setPatientGender(e.target.value as any)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
            </Box>
          </Box>
        </Card>

        {/* Section 2: Restoration & Tooth Selection */}
        <Card
          title="Odontogram & Restoration Specifications"
          subtitle="Choose the restoration and mark teeth on the interactive chart"
          icon={<Sparkles size={22} />}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: '16px' }}>
              <Field label="Restoration Type & Material" required>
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

              <Field label="Prescription Quantity" hint="Calculated from selected teeth">
                <input
                  type="number"
                  min="1"
                  max="32"
                  className="hjm-input"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                />
              </Field>
            </Box>

            {/* Tooth Chart */}
            <ToothChartSelector selectedTeeth={selectedTeeth} onChange={setSelectedTeeth} />
          </Box>
        </Card>

        {/* Section 3: Shade & Esthetics */}
        <Card
          title="Shade, Translucency & Esthetics"
          subtitle="Define shades according to standard dental shade guides"
          icon={<Stethoscope size={22} />}
        >
          <ShadeSelector value={shadeSpecs} onChange={setShadeSpecs} />
        </Card>

        {/* Section 4: Scans, Digital Files & Logistics */}
        <Card
          title="Digital Scans & Supporting Files"
          subtitle="Attach intraoral STL scans, bite registration, and clinical shade photographs"
          icon={<FileText size={22} />}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <FileUploadZone files={files} onFilesChange={setFiles} maxSizeMB={50} />

            {/* Physical Material Check */}
            <Box
              sx={{
                padding: '16px',
                borderRadius: '12px',
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 600, color: c.text }}>
                <input
                  type="checkbox"
                  checked={hasPhysicalItems}
                  onChange={(e) => setHasPhysicalItems(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: c.primary }}
                />
                Sending physical materials (Impression trays, bite wax, stone model, or articulator)
              </label>

              {hasPhysicalItems && (
                <Box sx={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {['Alginate / Silicone Impression', 'Stone Model / Cast', 'Bite Wax Rim', 'Semi-Adjustable Articulator', 'Shade Tab'].map((item) => {
                    const checked = physicalItemsList.includes(item)
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => togglePhysicalItem(item)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: checked ? `2px solid ${c.primary}` : `1px solid ${c.border}`,
                          backgroundColor: checked ? `${c.primary}22` : c.surface,
                          color: checked ? c.primary : c.text,
                          fontSize: '0.82rem',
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
              )}
            </Box>

            {/* Instructions */}
            <Field label="Special Clinical Instructions / Technician Notes">
              <textarea
                className="hjm-input"
                rows={3}
                placeholder="e.g. Provide light proximal contacts; leave 0.5mm occlusal clearance for antagonist..."
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
              />
            </Field>
          </Box>
        </Card>

        {/* Action Buttons */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
            paddingTop: '8px',
          }}
        >
          {onCancel && (
            <Button variant="ghost" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
          <Button variant="secondary" icon={<RotateCcw size={18} />} onClick={handleReset} disabled={loading}>
            Reset Form
          </Button>
          <Button type="submit" variant="primary" icon={<Send size={18} />} loading={loading}>
            Submit Digital Rx Order
          </Button>
        </Box>
      </Box>
    </form>
  )
}

