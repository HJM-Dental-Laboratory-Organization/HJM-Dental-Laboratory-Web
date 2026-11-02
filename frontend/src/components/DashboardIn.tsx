import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Box, CircularProgress, Dialog, DialogContent } from '@mui/material'
import {
  Camera,
  ClipboardList,
  Image as ImageIcon,
  Save,
  Trash2,
  X,
  Search,
  User,
  Stethoscope,
  Sparkles,
  Calendar,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Button, Card, ConfirmDialog, EmptyState, Field, StatusPill, getStatusMeta, useToast } from '../shared/ui'
import { useDesign } from '../theme/design'
import { useAuth } from '../context/AuthContext'
import { clientService, jobOrderService } from '../services'
import { Client } from '../types/api'

/* ------------------------------------------------------------------ */
/* Helpers & Types                                                    */
/* ------------------------------------------------------------------ */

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
  caseType: string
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
  remarks: string
  encodedBy: string
}

type Errors = Partial<Record<'clientID' | 'patientName' | 'dueDate' | 'quantity', string>>

interface OrderRow {
  jobOrderID: number
  clientID: number
  patientName?: string
  jobOrderStatus?: string
  jobOrderDescription?: string
  dateAdded?: string
  dueDate?: string
}

const itemOptions = [
  { field: 'porcelain', label: 'Porcelain' },
  { field: 'biteWax', label: 'Bite wax' },
  { field: 'shadeGuide', label: 'Shade guide' },
  { field: 'articulator', label: 'Articulator' },
] as const

const statusFilters = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'in progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
]

const formTabs = [
  { id: 1, label: 'Dentist / Client', title: 'Who is this case from?', subtitle: 'Choose the dentist or clinic', icon: Stethoscope },
  { id: 2, label: 'Patient Info', title: 'Who is the patient?', subtitle: 'Tell us who the work is for', icon: User },
  { id: 3, label: 'Work Specifications', title: 'What should the lab make?', subtitle: 'Describe the prosthesis and materials', icon: Sparkles },
  { id: 4, label: 'Schedule & Photo', title: 'When is it needed?', subtitle: 'Set target dates and attach reference photos', icon: Calendar },
]

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const DashboardIn: React.FC = () => {
  const { c } = useDesign()
  const { user } = useAuth()
  const { show, toast } = useToast()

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
      caseType: '',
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
      remarks: '',
      encodedBy: staffName,
    }),
    [staffName]
  )

  const [form, setForm] = useState<FormState>(blankForm)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  // Attachment
  const [attachment, setAttachment] = useState<{ file: File; name: string; url?: string } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [enlarged, setEnlarged] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Clients
  const [clients, setClients] = useState<Client[]>([])
  const [clientsLoading, setClientsLoading] = useState(true)
  const [clientsFailed, setClientsFailed] = useState(false)
  const [dentistFilter, setDentistFilter] = useState('')

  // Orders table
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersFailed, setOrdersFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [visible, setVisible] = useState(8)
  const [toDelete, setToDelete] = useState<OrderRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Load clients
  const loadClients = useCallback(async () => {
    setClientsLoading(true)
    setClientsFailed(false)
    try {
      const res = await clientService.getAll()
      setClients(toList(res))
    } catch {
      setClientsFailed(true)
    } finally {
      setClientsLoading(false)
    }
  }, [])

  // Load orders
  const loadOrders = useCallback(async () => {
    setOrdersLoading(true)
    setOrdersFailed(false)
    try {
      const res = await jobOrderService.getAll()
      setOrders(toList(res))
    } catch {
      setOrdersFailed(true)
    } finally {
      setOrdersLoading(false)
    }
  }, [])

  useEffect(() => {
    loadClients()
    loadOrders()
  }, [loadClients, loadOrders])

  useEffect(() => {
    setForm((f) => (f.encodedBy ? f : { ...f, encodedBy: staffName }))
  }, [staffName])

  // Filter clients
  const shownClients = useMemo(() => {
    const q = dentistFilter.trim().toLowerCase()
    return q ? clients.filter((cl) => (cl.clientName || '').toLowerCase().includes(q)) : clients
  }, [clients, dentistFilter])

  const clientName = useCallback(
    (id: number) => clients.find((c) => c.clientID === id)?.clientName || `Client #${id}`,
    [clients]
  )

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

  const validate = (): boolean => {
    const errs: Errors = {}
    if (!form.clientID) errs.clientID = 'Please choose a dentist.'
    if (!form.patientName.trim()) errs.patientName = 'Please enter the patient’s name.'
    if (!form.quantity || form.quantity < 1) errs.quantity = 'Quantity must be at least 1.'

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setSaving(true)
    const items = itemOptions.filter((o) => form[o.field]).map((o) => o.label)
    const parts = [
      form.caseType ? `Type: ${form.caseType}` : null,
      form.unitsShade ? `Units/shade: ${form.unitsShade}` : null,
      items.length ? `Items: ${items.join(', ')}` : null,
      form.contactNumber ? `Contact: ${form.contactNumber}` : null,
      form.encodedBy ? `Encoded by: ${form.encodedBy}` : null,
      form.remarks ? `Remarks: ${form.remarks}` : null,
    ].filter(Boolean)

    const payload = {
      clientID: Number(form.clientID),
      patientName: form.patientName.trim(),
      dateAdded: form.dateIn,
      timeAdded: form.timeIn ? `${form.timeIn}:00` : undefined,
      dueDate: form.dueDate || undefined,
      jobOrderDescription: parts.join(' | ') || 'Dental case',
      jobOrderQuantity: form.quantity || 1,
      jobOrderStatus: 'new' as const,
    }

    try {
      const created = await jobOrderService.create(payload)
      const newOrder: OrderRow = {
        jobOrderID: created?.jobOrderID || created?.id || Date.now(),
        clientID: Number(form.clientID),
        patientName: form.patientName.trim(),
        jobOrderStatus: 'new' as const,
        jobOrderDescription: payload.jobOrderDescription,
        dateAdded: form.dateIn,
        dueDate: form.dueDate,
      }
      setOrders((prev) => [newOrder, ...prev])
      show(`Case #${newOrder.jobOrderID} recorded successfully!`, 'success')
      handleClear()
      setActiveTab(1)
    } catch (err: any) {
      show(errorMessage(err, 'Could not save the case. Please try again.'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleClear = () => {
    removeAttachment()
    setForm(blankForm())
    setErrors({})
    setDentistFilter('')
  }

  // Filter existing orders
  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((o) => {
      const meta = getStatusMeta(o.jobOrderStatus)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'new' && meta.label === 'New') ||
        (statusFilter === 'in progress' && meta.label === 'In progress') ||
        (statusFilter === 'completed' && meta.label === 'Completed')
      const matchesText =
        !q ||
        String(o.jobOrderID).includes(q) ||
        (o.patientName || '').toLowerCase().includes(q) ||
        clientName(o.clientID).toLowerCase().includes(q)
      return matchesStatus && matchesText
    })
  }, [orders, search, statusFilter, clientName])

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await jobOrderService.delete(toDelete.jobOrderID)
      setOrders((prev) => prev.filter((o) => o.jobOrderID !== toDelete.jobOrderID))
      show(`Case #${toDelete.jobOrderID} was deleted.`, 'success')
      setToDelete(null)
    } catch (err: any) {
      show(errorMessage(err, 'We could not delete that case. Please try again.'), 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <DashboardHeader
        title="In-Cases Job Orders"
        subtitle="Step-by-step case intake form and active laboratory orders queue"
        stats={[
          { label: 'Cases on file', value: ordersLoading ? '…' : orders.length, tone: 'primary' },
          { label: 'Dentists', value: clients.length, tone: 'info' },
        ]}
      />

      {/* ====================================================================
          TABBED CASE INTAKE FORM (Separate tabs for each section)
          ==================================================================== */}
      <form onSubmit={handleSave} noValidate>
        <Card
          title="New Job Order Intake"
          subtitle="Complete each tab below to record a new prescription"
          action={
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button variant="secondary" size="md" onClick={handleClear} disabled={saving}>
                Clear
              </Button>
              <Button type="submit" size="md" loading={saving} icon={<Save size={16} />}>
                Save Case
              </Button>
            </div>
          }
        >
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
                  onClick={() => setActiveTab(tab.id)}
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
                <Button variant="primary" size="md" onClick={() => setActiveTab(2)}>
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

              <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
                <Button variant="secondary" size="md" onClick={() => setActiveTab(1)}>
                  <ArrowLeft size={16} />
                  <span>Back</span>
                </Button>
                <Button variant="primary" size="md" onClick={() => setActiveTab(3)}>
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
                <Field label="Type of case" htmlFor="caseType" hint="For example: flexible denture, retainer, crown">
                  <input
                    id="caseType"
                    className="hjm-input"
                    value={form.caseType}
                    onChange={setField('caseType')}
                    placeholder="e.g. Flexible Denture"
                  />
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
                <Button variant="primary" size="md" onClick={() => setActiveTab(4)}>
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

      {/* ====================================================================
          EXISTING CASES REPOSITORY TABLE
          ==================================================================== */}
      <Card
        title="Cases Already Received"
        subtitle="Search and review the active job orders on file"
        icon={<ClipboardList size={20} />}
        padded={false}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: `1px solid ${c.border}`,
          }}
        >
          <Box sx={{ position: 'relative', flex: '1 1 260px', maxWidth: 400 }}>
            <Search
              size={18}
              color={c.textMute}
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              className="hjm-input"
              type="search"
              aria-label="Search cases"
              placeholder="Search by patient, dentist or case ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setVisible(8)
              }}
              style={{ paddingLeft: 38 }}
            />
          </Box>
          <Box role="group" aria-label="Filter by status" sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {statusFilters.map((f) => (
              <Button
                key={f.value}
                variant={statusFilter === f.value ? 'primary' : 'secondary'}
                size="md"
                onClick={() => {
                  setStatusFilter(f.value)
                  setVisible(8)
                }}
              >
                {f.label}
              </Button>
            ))}
          </Box>
        </Box>

        {ordersLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
            <CircularProgress size={32} sx={{ color: c.primary }} />
          </Box>
        ) : ordersFailed ? (
          <EmptyState
            title="We could not load the cases"
            message="Please check your connection and try again."
            action={
              <Button variant="secondary" onClick={loadOrders}>
                Retry
              </Button>
            }
          />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            title="No matching cases found"
            message={search ? 'No job orders matched your search criteria.' : 'No cases recorded yet.'}
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="hjm-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Dentist / Clinic</th>
                  <th>Patient Name</th>
                  <th>Description / Specs</th>
                  <th>Received</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.slice(0, visible).map((order) => {
                  const meta = getStatusMeta(order.jobOrderStatus)
                  return (
                    <tr key={order.jobOrderID}>
                      <td style={{ fontWeight: 700, color: c.text }}>#{order.jobOrderID}</td>
                      <td style={{ fontWeight: 600 }}>{clientName(order.clientID)}</td>
                      <td>{order.patientName || 'Anonymous'}</td>
                      <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: c.textSoft, fontSize: '0.84rem' }}>
                        {order.jobOrderDescription || '—'}
                      </td>
                      <td style={{ color: c.textMute, fontSize: '0.84rem' }}>
                        {order.dateAdded ? new Date(order.dateAdded).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </td>
                      <td style={{ color: c.textMute, fontSize: '0.84rem' }}>
                        {order.dueDate ? new Date(order.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </td>
                      <td>
                        <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Button
                          variant="danger"
                          size="md"
                          onClick={() => setToDelete(order)}
                          aria-label={`Delete case ${order.jobOrderID}`}
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {filteredOrders.length > visible && (
          <Box sx={{ padding: '16px', display: 'flex', justifyContent: 'center', borderTop: `1px solid ${c.border}` }}>
            <Button variant="secondary" size="md" onClick={() => setVisible((v) => v + 8)}>
              Load More Cases ({filteredOrders.length - visible} remaining)
            </Button>
          </Box>
        )}
      </Card>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete Job Order"
        message={`Are you sure you want to delete Case #${toDelete?.jobOrderID}? This cannot be undone.`}
        confirmLabel={deleting ? 'Deleting…' : 'Delete Case'}
        danger
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />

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

      {toast}
    </Box>
  )
}

export default DashboardIn
