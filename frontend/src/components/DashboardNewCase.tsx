import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  Image as ImageIcon,
  Save,
  X,
  User,
  Stethoscope,
  Sparkles,
  Calendar,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react'
import { Button, Card, Field, ConfirmDialog, useToast } from '../shared/ui'
import DraftBanner from '../shared/components/DraftBanner'
import {
  useFormDraft,
  useOnlineStatus,
  useOfflineOutbox,
  isNetworkError,
} from '../shared/hooks'
import { useDesign } from '../theme/design'
import { useAuth } from '../context/AuthContext'
import { clientService, jobOrderService } from '../services'
import { Client } from '../types/api'
import { LAB_SERVICES } from '../shared/constants/labServices'

const pad = (n: number) => String(n).padStart(2, '0')
const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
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

interface FormState {
  clientID: number | ''
  patientName: string
  contactNumber: string
  gender: string
  age: string
  facialForm: string
  caseType: string
  workMode: 'Direct' | 'Trial'
  unitsShade: string
  quantity: number
  dateIn: string
  timeIn: string
  dueDate: string
  dueTime: string
  porcelain: boolean
  biteWax: boolean
  shadeGuide: boolean
  articulator: boolean
  tray: boolean
  modelCast: boolean
  opposingCast: boolean
  oldDenture: boolean
  remarks: string
  encodedBy: string
}

type Errors = Partial<Record<'clientID' | 'patientName' | 'dueDate' | 'quantity', string>>

const itemOptions = [
  { field: 'tray', label: 'Tray' },
  { field: 'shadeGuide', label: 'Shade guide' },
  { field: 'biteWax', label: 'Bite wax' },
  { field: 'modelCast', label: 'Model cast' },
  { field: 'opposingCast', label: 'Opposing cast' },
  { field: 'articulator', label: 'Articulator' },
  { field: 'oldDenture', label: 'Old denture' },
  { field: 'porcelain', label: 'Porcelain' },
] as const

const formTabs = [
  { id: 1, label: 'Dentist / Client', title: 'Who is this case from?', subtitle: 'Choose the dentist or clinic', icon: Stethoscope },
  { id: 2, label: 'Patient Info', title: 'Who is the patient?', subtitle: 'Tell us who the work is for', icon: User },
  { id: 3, label: 'Work Specifications', title: 'What should the lab make?', subtitle: 'Describe the prosthesis and materials', icon: Sparkles },
  { id: 4, label: 'Schedule & Photo', title: 'When is it needed?', subtitle: 'Set target dates and attach reference photos', icon: Calendar },
]

export default function DashboardNewCase() {
  const navigate = useNavigate()
  const { c, fonts } = useDesign()
  const { user } = useAuth()
  const { show, toast } = useToast()
  const isOnline = useOnlineStatus()
  const userId = (user as any)?.userID || (user as any)?.id

  const [activeTab, setActiveTab] = useState(1)

  const staffName = useMemo(() => {
    const u = user as any
    return u?.name || u?.fullName || (u?.email ? String(u.email).split('@')[0] : '')
  }, [user])

  const blankForm = useCallback(
    (): FormState => ({
      clientID: '',
      patientName: '',
      contactNumber: '',
      gender: '',
      age: '',
      facialForm: '',
      caseType: '',
      workMode: 'Direct',
      unitsShade: '',
      quantity: 1,
      dateIn: todayStr(),
      timeIn: nowTime(),
      dueDate: '',
      dueTime: '17:00',
      porcelain: false,
      biteWax: false,
      shadeGuide: false,
      articulator: false,
      tray: false,
      modelCast: false,
      opposingCast: false,
      oldDenture: false,
      remarks: '',
      encodedBy: staffName,
    }),
    [staffName]
  )

  const {
    value: form,
    setValue: setForm,
    restoredFromDraft,
    lastSavedAt,
    clearDraft,
  } = useFormDraft<FormState>('admin_new_case', blankForm, { userId })
  const { pendingCount, syncing, enqueue } = useOfflineOutbox(userId)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false)

  // Attachment
  const [attachment, setAttachment] = useState<{ file: File; name: string; url?: string } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [enlarged, setEnlarged] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Clients
  const [clients, setClients] = useState<Client[]>([])
  const [clientsFailed, setClientsFailed] = useState(false)
  const [dentistFilter, setDentistFilter] = useState('')

  const loadClients = useCallback(async () => {
    setClientsFailed(false)
    try {
      const res = await clientService.getAll()
      setClients(toList(res))
    } catch {
      setClientsFailed(true)
    }
  }, [])

  useEffect(() => {
    loadClients()
  }, [loadClients])

  useEffect(() => {
    setForm((f) => (f.encodedBy ? f : { ...f, encodedBy: staffName }))
  }, [staffName])

  const shownClients = useMemo(() => {
    const q = dentistFilter.trim().toLowerCase()
    return q ? clients.filter((cl) => (cl.clientName || '').toLowerCase().includes(q)) : clients
  }, [clients, dentistFilter])

  const setField =
    (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const v = e.target.value
      setForm((f) => ({ ...f, [k]: k === 'quantity' ? Math.max(1, Number(v) || 1) : v }))
      if (errors[k as keyof Errors]) {
        setErrors((prev) => ({ ...prev, [k]: undefined }))
      }
    }

  const addAttachment = (file: File) => {
    if (!file.type.startsWith('image/')) {
      show('Please upload an image file (e.g. JPG, PNG).', 'error')
      return
    }
    const url = URL.createObjectURL(file)
    setAttachment({ file, name: file.name, url })
    show(`Attached "${file.name}".`, 'success')
  }

  const removeAttachment = () => {
    if (attachment?.url) URL.revokeObjectURL(attachment.url)
    setAttachment(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const getStepErrors = (step: number): Errors => {
    const errs: Errors = {}
    if (step === 1 && !form.clientID) {
      errs.clientID = 'Please choose a dentist.'
    }
    if (step === 2 && !form.patientName.trim()) {
      errs.patientName = 'Please enter the patient’s name.'
    }
    if (step === 3 && (!form.quantity || form.quantity < 1)) {
      errs.quantity = 'Quantity must be at least 1.'
    }
    return errs
  }

  const goToTab = (targetTab: number) => {
    if (targetTab <= activeTab) {
      setActiveTab(targetTab)
      return
    }
    for (let step = activeTab; step < targetTab; step += 1) {
      const stepErrs = getStepErrors(step)
      if (Object.keys(stepErrs).length > 0) {
        setErrors((prev) => ({ ...prev, ...stepErrs }))
        setActiveTab(step)
        show('Please complete the required fields in this section first.', 'error')
        return
      }
    }
    setActiveTab(targetTab)
  }

  const validate = (): boolean => {
    const errs: Errors = {
      ...getStepErrors(1),
      ...getStepErrors(2),
      ...getStepErrors(3),
    }

    setErrors(errs)
    if (Object.keys(errs).length > 0) {
      if (errs.clientID) setActiveTab(1)
      else if (errs.patientName) setActiveTab(2)
      else if (errs.quantity) setActiveTab(3)
      show('Please fill in the required fields highlighted in red.', 'error')
      return false
    }
    return true
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setConfirmSubmitOpen(true)
  }

  const executeSave = async () => {
    setConfirmSubmitOpen(false)
    setSaving(true)
    const items = itemOptions.filter((o) => form[o.field]).map((o) => o.label)
    const parts = [
      form.caseType ? `Type: ${form.caseType}` : null,
      form.workMode ? `Mode: ${form.workMode}` : null,
      form.unitsShade ? `Units/shade: ${form.unitsShade}` : null,
      form.gender ? `Gender: ${form.gender}` : null,
      form.age ? `Age: ${form.age}` : null,
      form.facialForm ? `Facial Form: ${form.facialForm}` : null,
      items.length ? `Items: ${items.join(', ')}` : null,
      form.contactNumber ? `Contact: ${form.contactNumber}` : null,
      form.encodedBy ? `Encoded by: ${form.encodedBy}` : null,
      form.remarks ? `Remarks: ${form.remarks}` : null,
    ].filter(Boolean)

    const dateAddedIso = new Date(
      `${form.dateIn}T${form.timeIn ? `${form.timeIn}:00` : '00:00:00'}`
    ).toISOString()
    const dueDateIso = form.dueDate
      ? new Date(
          `${form.dueDate}T${form.dueTime ? `${form.dueTime}:00` : '17:00:00'}`
        ).toISOString()
      : undefined

    const payload = {
      clientID: Number(form.clientID),
      patientName: form.patientName.trim(),
      dateAdded: dateAddedIso,
      timeAdded: form.timeIn ? `${form.timeIn}:00` : undefined,
      dueDate: dueDateIso,
      jobOrderDescription: parts.join(' | ') || 'Dental case',
      jobOrderQuantity: form.quantity || 1,
      jobOrderStatus: 'new' as const,
    }

    if (!isOnline) {
      enqueue(payload, form.patientName.trim())
      clearDraft(blankForm())
      show('No internet — Case queued locally and will auto-submit once online.', 'warning')
      setSaving(false)
      return
    }

    try {
      const created = await jobOrderService.create(payload)
      const caseId = created?.jobOrderID || created?.id || 'New'
      clearDraft(blankForm())
      show(`Case #${caseId} recorded successfully!`, 'success')
      navigate('/admin/in')
    } catch (err: any) {
      if (isNetworkError(err)) {
        enqueue(payload, form.patientName.trim())
        clearDraft(blankForm())
        show('Connection lost — Case queued locally and will auto-submit once online.', 'warning')
        return
      }
      show(errorMessage(err, 'Could not save the case. Your draft is saved locally.'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleClear = () => {
    removeAttachment()
    clearDraft(blankForm())
    setErrors({})
    setDentistFilter('')
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: 1040, margin: '0 auto' }}>
      {/* Page Header with Back Button */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link
            to="/in"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 38,
              height: 38,
              borderRadius: '8px',
              border: `1px solid ${c.border}`,
              backgroundColor: c.surface,
              color: c.text,
              textDecoration: 'none',
            }}
            title="Back to In-Cases"
          >
            <ArrowLeft size={18} />
          </Link>
          <Box>
            <Box
              component="h1"
              sx={{
                margin: 0,
                fontFamily: fonts.display,
                fontSize: { xs: '1.4rem', md: '1.75rem' },
                fontWeight: 700,
                color: c.text,
              }}
            >
              New Job Order Intake
            </Box>
            <Box sx={{ fontSize: '0.86rem', color: c.textMute, marginTop: '2px' }}>
              Fill in each tab below to record a new prescription
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" size="md" onClick={() => navigate('/admin/in')}>
            Cancel
          </Button>
          <Button variant="primary" size="md" onClick={handleSave} loading={saving} icon={<Save size={16} />}>
            Save Case
          </Button>
        </Box>
      </Box>

      {/* Draft / Connection Banner */}
      <DraftBanner
        isOnline={isOnline}
        restoredFromDraft={restoredFromDraft}
        lastSavedAt={lastSavedAt}
        pendingSyncCount={pendingCount}
        syncing={syncing}
        onDiscard={handleClear}
      />

      {/* Main Tabbed Form Card */}
      <form onSubmit={handleSave} noValidate>
        <Card>
          {/* Tab Navigation Strip */}
          <Box
            sx={{
              display: 'flex',
              gap: '8px',
              borderBottom: `1px solid ${c.border}`,
              paddingBottom: '14px',
              marginBottom: '20px',
              overflowX: 'auto',
            }}
          >
            {formTabs.map((tab) => {
              const active = activeTab === tab.id
              const Icon = tab.icon
              const hasError =
                (tab.id === 1 && errors.clientID) ||
                (tab.id === 2 && errors.patientName) ||
                (tab.id === 3 && errors.quantity)

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => goToTab(tab.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: `1.5px solid ${hasError ? c.danger : active ? c.primary : c.border}`,
                    backgroundColor: active ? c.primarySoft : c.surfaceAlt,
                    color: hasError ? c.danger : active ? c.primary : c.text,
                    fontWeight: active ? 700 : 600,
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      backgroundColor: hasError ? c.danger : active ? c.primary : c.borderStrong,
                      color: '#FFFFFF',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {tab.id}
                  </span>
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </Box>

          {/* TAB 1: Dentist & Client */}
          {activeTab === 1 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <Stethoscope size={20} style={{ color: c.primary }} />
                <Box>
                  <Box sx={{ fontWeight: 700, fontSize: '1.05rem', color: c.text }}>1. Who is this case from?</Box>
                  <Box sx={{ fontSize: '0.82rem', color: c.textMute }}>Choose the dentist or partner clinic</Box>
                </Box>
              </Box>

              {clientsFailed && (
                <Box
                  role="alert"
                  sx={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    bgcolor: c.warningSoft,
                    color: c.text,
                    border: `1px solid ${c.warning}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontSize: '0.88rem' }}>The dentist list could not be loaded.</span>
                  <Button variant="secondary" size="md" onClick={loadClients}>
                    Retry
                  </Button>
                </Box>
              )}

              <Field
                label="Dentist or client"
                htmlFor="field-clientID"
                required
                error={errors.clientID}
                hint={clients.length > 12 ? 'Type in the filter below to narrow the options.' : undefined}
              >
                <select
                  id="field-clientID"
                  className="hjm-input"
                  value={form.clientID}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, clientID: e.target.value === '' ? '' : Number(e.target.value) }))
                    setErrors((prev) => ({ ...prev, clientID: undefined }))
                  }}
                  aria-invalid={errors.clientID ? true : undefined}
                >
                  <option value="">Choose a dentist…</option>
                  {shownClients.map((cl) => (
                    <option key={cl.clientID} value={cl.clientID}>
                      {cl.clientName}
                    </option>
                  ))}
                </select>
              </Field>

              {clients.length > 8 && (
                <Field label="Narrow the dentist list" htmlFor="dentist-filter">
                  <input
                    id="dentist-filter"
                    className="hjm-input"
                    type="search"
                    value={dentistFilter}
                    onChange={(e) => setDentistFilter(e.target.value)}
                    placeholder="Type part of a dentist or clinic name"
                  />
                </Field>
              )}

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <Button variant="primary" size="md" onClick={() => goToTab(2)}>
                  <span>Next: Patient Info</span>
                  <ArrowRight size={16} />
                </Button>
              </Box>
            </Box>
          )}

          {/* TAB 2: Patient Info */}
          {activeTab === 2 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <User size={20} style={{ color: c.info }} />
                <Box>
                  <Box sx={{ fontWeight: 700, fontSize: '1.05rem', color: c.text }}>2. Who is the patient?</Box>
                  <Box sx={{ fontSize: '0.82rem', color: c.textMute }}>Tell us who the restoration is for</Box>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '16px' }}>
                <Field label="Patient full name" htmlFor="field-patientName" required error={errors.patientName}>
                  <input
                    id="field-patientName"
                    className="hjm-input"
                    value={form.patientName}
                    onChange={setField('patientName')}
                    placeholder="e.g. Maria Santos"
                    maxLength={60}
                    aria-invalid={errors.patientName ? true : undefined}
                  />
                </Field>
                <Field label="Patient contact number" htmlFor="contactNumber" hint="Optional">
                  <input
                    id="contactNumber"
                    className="hjm-input"
                    inputMode="tel"
                    value={form.contactNumber}
                    onChange={setField('contactNumber')}
                    placeholder="e.g. 0917 123 4567"
                  />
                </Field>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: '16px' }}>
                <Field label="Gender" htmlFor="gender" hint="Optional">
                  <select
                    id="gender"
                    className="hjm-input"
                    value={form.gender}
                    onChange={setField('gender')}
                  >
                    <option value="">-- Select --</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </Field>
                <Field label="Age" htmlFor="age" hint="Optional">
                  <input
                    id="age"
                    className="hjm-input"
                    inputMode="numeric"
                    value={form.age}
                    onChange={setField('age')}
                    placeholder="e.g. 34"
                    maxLength={4}
                  />
                </Field>
                <Field label="Facial Form" htmlFor="facialForm" hint="Optional">
                  <select
                    id="facialForm"
                    className="hjm-input"
                    value={form.facialForm}
                    onChange={setField('facialForm')}
                  >
                    <option value="">-- Select --</option>
                    <option value="Square">Square</option>
                    <option value="Tapering">Tapering</option>
                    <option value="Ovoid">Ovoid</option>
                  </select>
                </Field>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr' }, gap: '16px' }}>
                <Field label="Order Mode" htmlFor="workMode" hint="Direct finish vs Trial fit">
                  <select
                    id="workMode"
                    className="hjm-input"
                    value={form.workMode}
                    onChange={setField('workMode')}
                  >
                    <option value="Direct">Direct</option>
                    <option value="Trial">Trial</option>
                  </select>
                </Field>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
                <Button variant="secondary" size="md" onClick={() => setActiveTab(1)}>
                  <ArrowLeft size={16} />
                  <span>Back</span>
                </Button>
                <Button variant="primary" size="md" onClick={() => goToTab(3)}>
                  <span>Next: Work Specifications</span>
                  <ArrowRight size={16} />
                </Button>
              </Box>
            </Box>
          )}

          {/* TAB 3: Work Specifications */}
          {activeTab === 3 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <Sparkles size={20} style={{ color: c.success }} />
                <Box>
                  <Box sx={{ fontWeight: 700, fontSize: '1.05rem', color: c.text }}>3. What should the lab make?</Box>
                  <Box sx={{ fontSize: '0.82rem', color: c.textMute }}>Describe the prosthesis, quantity, and shade</Box>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: '16px' }}>
                <Field label="Type of case" htmlFor="caseType" hint="Select from the laboratory service catalog (auto-sets target due date)">
                  <select
                    id="caseType"
                    className="hjm-input"
                    value={form.caseType}
                    onChange={(e) => {
                      const name = e.target.value
                      const svc = LAB_SERVICES.find((s) => s.name === name)
                      let nextDue = form.dueDate
                      if (svc) {
                        const d = new Date()
                        d.setDate(d.getDate() + svc.turnaroundDays)
                        nextDue = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
                      }
                      setForm((f) => ({ ...f, caseType: name, dueDate: nextDue }))
                    }}
                  >
                    <option value="">-- Select Laboratory Service --</option>
                    {LAB_SERVICES.map((svc) => (
                      <option key={svc.id} value={svc.name}>
                        [{svc.category}] {svc.name} (₱{svc.price.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="How many units?" htmlFor="field-quantity" required error={errors.quantity}>
                  <input
                    id="field-quantity"
                    className="hjm-input"
                    type="number"
                    min={1}
                    value={form.quantity}
                    onChange={setField('quantity')}
                    aria-invalid={errors.quantity ? true : undefined}
                  />
                </Field>
              </Box>

              <Field label="Units and shade" htmlFor="unitsShade" hint="For example: A2, 3 units">
                <input
                  id="unitsShade"
                  className="hjm-input"
                  value={form.unitsShade}
                  onChange={setField('unitsShade')}
                  placeholder="e.g. Shade A2, Upper 3 units"
                />
              </Field>

              {/* Items checklist */}
              <div>
                <label className="hjm-label">Items that came with the case</label>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: '10px' }}>
                  {itemOptions.map(({ field, label }) => (
                    <Box
                      component="label"
                      key={field}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 14px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        border: `1.5px solid ${form[field] ? c.primary : c.border}`,
                        bgcolor: form[field] ? c.primarySoft : c.surfaceAlt,
                        color: c.text,
                        transition: 'all 0.12s ease',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={form[field]}
                        onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.checked }))}
                        style={{ width: 18, height: 18, accentColor: c.primary }}
                      />
                      <span>{label}</span>
                    </Box>
                  ))}
                </Box>
              </div>

              <Field label="Instructions or remarks" htmlFor="remarks" hint="Anything the technician should know">
                <textarea
                  id="remarks"
                  className="hjm-input"
                  rows={3}
                  value={form.remarks}
                  onChange={setField('remarks')}
                  placeholder="Special instructions or lab observations..."
                />
              </Field>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
                <Button variant="secondary" size="md" onClick={() => setActiveTab(2)}>
                  <ArrowLeft size={16} />
                  <span>Back</span>
                </Button>
                <Button variant="primary" size="md" onClick={() => goToTab(4)}>
                  <span>Next: Schedule & Photo</span>
                  <ArrowRight size={16} />
                </Button>
              </Box>
            </Box>
          )}

          {/* TAB 4: Schedule & Media */}
          {activeTab === 4 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <Calendar size={20} style={{ color: c.warning }} />
                <Box>
                  <Box sx={{ fontWeight: 700, fontSize: '1.05rem', color: c.text }}>4. When is it needed?</Box>
                  <Box sx={{ fontSize: '0.82rem', color: c.textMute }}>Delivery schedule, encoder, and digital attachments</Box>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '16px' }}>
                <Field label="Date received" htmlFor="dateIn">
                  <input id="dateIn" className="hjm-input" type="date" value={form.dateIn} onChange={setField('dateIn')} />
                </Field>
                <Field label="Time received" htmlFor="timeIn">
                  <input id="timeIn" className="hjm-input" type="time" value={form.timeIn} onChange={setField('timeIn')} />
                </Field>
                <Field label="Target due date" htmlFor="field-dueDate" error={errors.dueDate} hint="Expected completion">
                  <input
                    id="field-dueDate"
                    className="hjm-input"
                    type="date"
                    value={form.dueDate}
                    onChange={setField('dueDate')}
                    aria-invalid={errors.dueDate ? true : undefined}
                  />
                </Field>
                <Field label="Due time" htmlFor="dueTime">
                  <input id="dueTime" className="hjm-input" type="time" value={form.dueTime} onChange={setField('dueTime')} />
                </Field>
              </Box>

              <Field label="Encoded by" htmlFor="encodedBy" hint="Staff member logging this entry">
                <input id="encodedBy" className="hjm-input" value={form.encodedBy} onChange={setField('encodedBy')} />
              </Field>

              {/* Photo Upload Area */}
              <div>
                <label className="hjm-label">Prescription / Impression Attachment</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) addAttachment(file)
                  }}
                />
                <Box
                  component="button"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e: React.DragEvent) => {
                    e.preventDefault()
                    setDragOver(true)
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e: React.DragEvent) => {
                    e.preventDefault()
                    setDragOver(false)
                    const file = e.dataTransfer.files?.[0]
                    if (file) addAttachment(file)
                  }}
                  sx={{
                    width: '100%',
                    minHeight: 120,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '16px',
                    borderRadius: '8px',
                    border: `2px dashed ${dragOver ? c.success : c.borderStrong}`,
                    bgcolor: dragOver ? c.successSoft : c.surfaceAlt,
                    color: c.text,
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <ImageIcon size={28} style={{ color: c.primary }} />
                  <span>{attachment ? 'Change attached photo' : 'Click to choose image or drag & drop here'}</span>
                </Box>

                {attachment && (
                  <Box sx={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '14px', padding: '10px', borderRadius: '8px', border: `1px solid ${c.border}`, bgcolor: c.surfaceAlt }}>
                    {attachment.url && (
                      <img
                        src={attachment.url}
                        alt="Attachment Preview"
                        style={{ width: 64, height: 64, borderRadius: 6, objectFit: 'cover' }}
                      />
                    )}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ fontWeight: 600, fontSize: '0.88rem', color: c.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {attachment.name}
                      </Box>
                      <Box sx={{ fontSize: '0.76rem', color: c.success }}>Image ready for case file</Box>
                    </Box>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {attachment.url && (
                        <Button variant="secondary" size="md" onClick={() => setEnlarged(true)}>
                          Preview
                        </Button>
                      )}
                      <Button variant="danger" size="md" onClick={removeAttachment}>
                        Remove Image
                      </Button>
                    </div>
                  </Box>
                )}
              </div>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
                <Button variant="secondary" size="md" onClick={() => setActiveTab(3)}>
                  <ArrowLeft size={16} />
                  <span>Back</span>
                </Button>
                <Button type="submit" size="md" loading={saving} icon={<Save size={16} />}>
                  {saving ? 'Saving Case…' : 'Save & Submit Case'}
                </Button>
              </Box>
            </Box>
          )}
        </Card>
      </form>

      {/* Photo Lightbox */}
      <Dialog open={enlarged} onClose={() => setEnlarged(false)} maxWidth="md" fullWidth>
        <DialogContent sx={{ position: 'relative', padding: 0, bgcolor: '#000', display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => setEnlarged(false)}
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              border: 'none',
              background: 'rgba(0,0,0,0.6)',
              color: '#fff',
              borderRadius: '50%',
              padding: 6,
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
          {attachment?.url && (
            <img src={attachment.url} alt="Enlarged Attachment" style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain' }} />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmSubmitOpen}
        title="Submit New Case?"
        message={`Record case for ${form.patientName || 'patient'} (${form.caseType || 'Dental case'})?`}
        confirmLabel="Yes, Submit Case"
        onConfirm={executeSave}
        onCancel={() => setConfirmSubmitOpen(false)}
      />

      {toast}
    </Box>
  )
}

