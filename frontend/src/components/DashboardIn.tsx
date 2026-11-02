import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Box, CircularProgress, Dialog, DialogContent } from '@mui/material'
import { Camera, ClipboardList, Image as ImageIcon, Save, Trash2, X, Search, Stethoscope, UserRound } from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Button, Card, ConfirmDialog, EmptyState, Field, StatusPill, getStatusMeta, useToast } from '../shared/ui'
import { useDesign } from '../theme/design'
import { useAuth } from '../context/AuthContext'
import { clientService, jobOrderService } from '../services'
import { Client } from '../types/api'

/* ------------------------------------------------------------------ */
/* helpers                                                             */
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

const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
    : '—'

/* ------------------------------------------------------------------ */
/* component                                                           */
/* ------------------------------------------------------------------ */

const DashboardIn: React.FC = () => {
  const { c } = useDesign()
  const { user } = useAuth()
  const { show, toast } = useToast()

  const staffName = useMemo(() => {
    const u = user as any
    return u?.name || u?.fullName || (u?.email ? String(u.email).split('@')[0] : '')
  }, [user])

  const blankForm = useCallback(
    (keepDentist: number | '' = ''): FormState => ({
      clientID: keepDentist,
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
    [staffName],
  )

  const [form, setForm] = useState<FormState>(() => blankForm())
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [clientsFailed, setClientsFailed] = useState(false)
  const [dentistFilter, setDentistFilter] = useState('')

  const [attachment, setAttachment] = useState<{ name: string; url?: string } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [enlarged, setEnlarged] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [orders, setOrders] = useState<OrderRow[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersFailed, setOrdersFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [visible, setVisible] = useState(8)
  const [toDelete, setToDelete] = useState<OrderRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  /* ---------- data loading ---------- */
  const loadClients = useCallback(async () => {
    try {
      const res = await clientService.getAll()
      setClients(toList(res))
      setClientsFailed(false)
    } catch {
      setClientsFailed(true)
    }
  }, [])

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true)
    try {
      const res = await jobOrderService.getAll()
      setOrders(toList(res))
      setOrdersFailed(false)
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

  // Fill in the staff name once the signed-in user is known
  useEffect(() => {
    setForm((f) => (f.encodedBy ? f : { ...f, encodedBy: staffName }))
  }, [staffName])

  useEffect(
    () => () => {
      if (attachment?.url) URL.revokeObjectURL(attachment.url)
    },
    [attachment],
  )

  const clientName = useCallback(
    (id: number) => clients.find((cl) => cl.clientID === id)?.clientName ?? `Dentist #${id}`,
    [clients],
  )

  const shownClients = useMemo(() => {
    const q = dentistFilter.trim().toLowerCase()
    return q ? clients.filter((cl) => cl.clientName.toLowerCase().includes(q)) : clients
  }, [clients, dentistFilter])

  /* ---------- form handling ---------- */
  const setField =
    <K extends keyof FormState>(key: K) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const raw = e.target.value
      setForm((f) => ({ ...f, [key]: key === 'quantity' ? Number(raw) : raw }) as FormState)
      if (key in errors) setErrors((prev) => ({ ...prev, [key]: undefined }))
    }

  const validate = (): Errors => {
    const next: Errors = {}
    if (form.clientID === '') next.clientID = 'Please choose which dentist this case is from.'
    if (!form.patientName.trim()) next.patientName = "Please enter the patient's name."
    else if (form.patientName.trim().length > 50)
      next.patientName = 'The name is too long. Please use 50 letters or fewer.'
    if (!Number.isInteger(form.quantity) || form.quantity < 1)
      next.quantity = 'Please enter a quantity of 1 or more.'
    if (form.dueDate) {
      const received = new Date(`${form.dateIn}T${form.timeIn || '09:00'}`)
      const due = new Date(`${form.dueDate}T${form.dueTime || '17:00'}`)
      if (due <= received) next.dueDate = 'The due date must be after the date the case was received.'
    }
    return next
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      show('Please fix the highlighted items, then press Save again.', 'warning')
      const firstKey = Object.keys(found)[0]
      const target = document.getElementById(`field-${firstKey}`)
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      target?.focus()
      return
    }

    const items = itemOptions.filter((o) => form[o.field]).map((o) => o.label)
    const noteParts = [
      items.length ? `Items received: ${items.join(', ')}` : '',
      form.contactNumber.trim() ? `Patient contact: ${form.contactNumber.trim()}` : '',
      form.encodedBy.trim() ? `Encoded by: ${form.encodedBy.trim()}` : '',
    ].filter(Boolean)

    const payload = {
      clientID: Number(form.clientID),
      patientName: form.patientName.trim(),
      dateAdded: new Date(`${form.dateIn}T${form.timeIn || '09:00'}`).toISOString(),
      jobOrderStatus: 'new',
      jobOrderDescription:
        [form.caseType.trim(), form.unitsShade.trim()].filter(Boolean).join(' — ') || undefined,
      jobOrderQuantity: form.quantity,
      dueDate: form.dueDate
        ? new Date(`${form.dueDate}T${form.dueTime || '17:00'}`).toISOString()
        : undefined,
      note: noteParts.join('\n') || undefined,
      remarks: form.remarks.trim() || undefined,
    }

    setSaving(true)
    try {
      const res: any = await jobOrderService.create(payload as any)
      const saved = res?.data ?? res
      const id = saved?.jobOrderID
      show(
        id
          ? `Saved. Case #${id} for ${payload.patientName} is now on file.`
          : `Saved. The case for ${payload.patientName} is now on file.`,
        'success',
      )
      setForm(blankForm(form.clientID))
      setErrors({})
      removeAttachment(true)
      loadOrders()
    } catch (err: any) {
      show(errorMessage(err, 'We could not save this case. Nothing was lost - please try again.'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleClear = () => {
    setForm(blankForm())
    setErrors({})
    removeAttachment(true)
    show('The form has been cleared.', 'info')
  }

  /* ---------- attachment ---------- */
  const addAttachment = (file: File) => {
    if (attachment?.url) URL.revokeObjectURL(attachment.url)
    const isImage = file.type.startsWith('image/')
    setAttachment({ name: file.name, url: isImage ? URL.createObjectURL(file) : undefined })
    show(isImage ? 'Photo added for reference.' : 'File added for reference.', 'success')
  }

  const removeAttachment = (silent = false) => {
    if (attachment?.url) URL.revokeObjectURL(attachment.url)
    setAttachment(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (!silent) show('Photo removed.', 'info')
  }

  /* ---------- list ---------- */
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

  /* ---------- render ---------- */
  return (
    <Box>
      <DashboardHeader
        title="In-Cases Job Orders"
        subtitle="Record each case you receive from a dentist, then find it again below."
        stats={[
          { label: 'Cases on file', value: ordersLoading ? '…' : orders.length, tone: 'primary' },
          { label: 'Dentists', value: clients.length, tone: 'info' },
        ]}
      />

      <form onSubmit={handleSave} noValidate>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr' },
            gap: '24px',
            alignItems: 'start',
          }}
        >
          <Box sx={{ display: 'grid', gap: '24px' }}>
            {/* Step 1 */}
            <Card step={1} title="Who is this case from?" subtitle="Choose the dentist or client">
              {clientsFailed && (
                <Box
                  role="alert"
                  sx={{
                    marginBottom: '16px',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    bgcolor: c.warningSoft,
                    color: c.text,
                    border: `2px solid ${c.warning}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span>The dentist list could not be loaded.</span>
                  <Button variant="secondary" size="md" onClick={loadClients}>
                    Try again
                  </Button>
                </Box>
              )}
              <Box sx={{ display: 'grid', gap: '18px' }}>
                <Field
                  label="Dentist or client"
                  htmlFor="field-clientID"
                  required
                  error={errors.clientID}
                  hint={clients.length > 12 ? 'Long list? Type a name in the box below to narrow it down.' : undefined}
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
                {clients.length > 12 && (
                  <Field label="Narrow the dentist list" htmlFor="dentist-filter">
                    <input
                      id="dentist-filter"
                      className="hjm-input"
                      type="search"
                      value={dentistFilter}
                      onChange={(e) => setDentistFilter(e.target.value)}
                      placeholder="Type part of a name"
                    />
                  </Field>
                )}
              </Box>
            </Card>

            {/* Step 2 */}
            <Card step={2} title="Who is the patient?" subtitle="Tell us who the work is for" tone="info">
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '18px' }}>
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
            </Card>

            {/* Step 3 */}
            <Card step={3} title="What should the lab make?" subtitle="Describe the work" tone="success">
              <Box sx={{ display: 'grid', gap: '18px' }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: '18px' }}>
                  <Field label="Type of case" htmlFor="caseType" hint="For example: flexible denture, retainer, crown">
                    <input id="caseType" className="hjm-input" value={form.caseType} onChange={setField('caseType')} />
                  </Field>
                  <Field label="How many?" htmlFor="field-quantity" required error={errors.quantity}>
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
                  <input id="unitsShade" className="hjm-input" value={form.unitsShade} onChange={setField('unitsShade')} />
                </Field>

                <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend className="hjm-label">Items that came with the case</legend>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: '12px' }}>
                    {itemOptions.map(({ field, label }) => (
                      <Box
                        component="label"
                        key={field}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          minHeight: 56,
                          padding: '0 16px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontWeight: 700,
                          border: `2px solid ${form[field] ? c.primary : c.borderStrong}`,
                          bgcolor: form[field] ? c.primarySoft : c.surface,
                          color: c.text,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={form[field]}
                          onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.checked }))}
                          style={{ width: 24, height: 24, accentColor: c.primary }}
                        />
                        {label}
                      </Box>
                    ))}
                  </Box>
                </fieldset>

                <Field label="Instructions or remarks" htmlFor="remarks" hint="Anything the technician should know">
                  <textarea id="remarks" className="hjm-input" value={form.remarks} onChange={setField('remarks')} />
                </Field>
              </Box>
            </Card>

            {/* Step 4 */}
            <Card step={4} title="When is it needed?" subtitle="Dates and times" tone="warning">
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '18px' }}>
                <Field label="Date received" htmlFor="dateIn">
                  <input id="dateIn" className="hjm-input" type="date" value={form.dateIn} onChange={setField('dateIn')} />
                </Field>
                <Field label="Time received" htmlFor="timeIn">
                  <input id="timeIn" className="hjm-input" type="time" value={form.timeIn} onChange={setField('timeIn')} />
                </Field>
                <Field label="Due date" htmlFor="field-dueDate" error={errors.dueDate} hint="Optional">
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
            </Card>
          </Box>

          {/* Right column */}
          <Box sx={{ display: 'grid', gap: '24px' }}>
            <Card title="Photo" subtitle="Attach a picture for reference" icon={<Camera size={22} />} tone="info">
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
                  minHeight: 150,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  padding: '20px',
                  borderRadius: '16px',
                  border: `3px dashed ${dragOver ? c.success : c.primary}`,
                  bgcolor: dragOver ? c.successSoft : c.primarySoft,
                  color: c.text,
                  fontFamily: 'inherit',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <ImageIcon size={36} color={c.primary} aria-hidden />
                <span>{attachment ? 'Choose a different photo' : 'Choose a photo, or drag one here'}</span>
              </Box>

              {attachment && (
                <Box sx={{ marginTop: '18px', display: 'grid', gap: '12px', justifyItems: 'center' }}>
                  {attachment.url && (
                    <img
                      src={attachment.url}
                      alt="Attachment Preview"
                      style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 12, border: `2px solid ${c.border}`, objectFit: 'contain' }}
                    />
                  )}
                  <Box sx={{ fontWeight: 700, color: c.success, wordBreak: 'break-all', textAlign: 'center' }}>
                    ✓ {attachment.name}
                  </Box>
                  <Box sx={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {attachment.url && (
                      <Button variant="secondary" size="md" onClick={() => setEnlarged(true)}>
                        View larger
                      </Button>
                    )}
                    <Button variant="danger" size="md" onClick={() => removeAttachment()} icon={<X size={18} aria-hidden />}>
                      Remove Image
                    </Button>
                  </Box>
                </Box>
              )}

              <Box sx={{ marginTop: '16px', fontSize: '0.9rem', color: c.textSoft }}>
                Note: photos are shown here for reference only and are not stored with the case yet.
              </Box>
            </Card>

            <Card title="Staff" icon={<UserRound size={22} />} tone="neutral">
              <Field label="Encoded by" htmlFor="encodedBy" hint="Saved in the case notes">
                <input id="encodedBy" className="hjm-input" value={form.encodedBy} onChange={setField('encodedBy')} />
              </Field>
            </Card>

            <Card sx={{ position: { lg: 'sticky' }, top: { lg: 96 } }}>
              <Box sx={{ display: 'grid', gap: '12px' }}>
                <Button type="submit" loading={saving} icon={<Save size={20} aria-hidden />} fullWidth>
                  {saving ? 'Saving…' : 'Save case'}
                </Button>
                <Button variant="secondary" onClick={handleClear} disabled={saving} fullWidth>
                  Clear the form
                </Button>
              </Box>
            </Card>
          </Box>
        </Box>
      </form>

      {/* ---------- Existing cases ---------- */}
      <Box sx={{ marginTop: '40px' }}>
        <Card
          title="Cases already received"
          subtitle="Search and review the job orders on file"
          icon={<ClipboardList size={22} />}
          padded={false}
        >
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px 24px',
              borderBottom: `1px solid ${c.border}`,
            }}
          >
            <Box sx={{ position: 'relative', flex: '1 1 280px', maxWidth: 420 }}>
              <Search
                size={20}
                color={c.textMute}
                aria-hidden
                style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                className="hjm-input"
                type="search"
                aria-label="Search cases"
                placeholder="Search by patient, dentist or case number"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setVisible(8)
                }}
                style={{ paddingLeft: 46 }}
              />
            </Box>
            <Box role="group" aria-label="Filter by status" sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {statusFilters.map((f) => (
                <Button
                  key={f.value}
                  variant="secondary"
                  size="md"
                  aria-pressed={statusFilter === f.value}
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
            <Box sx={{ display: 'flex', justifyContent: 'center', padding: '56px' }}>
              <CircularProgress aria-label="Loading cases" />
            </Box>
          ) : ordersFailed ? (
            <EmptyState
              title="We could not load the cases"
              message="Please check your connection and try again."
              action={<Button onClick={loadOrders}>Try again</Button>}
            />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              icon={<Stethoscope size={32} />}
              title={orders.length === 0 ? 'No cases on file yet' : 'No cases match your search'}
              message={
                orders.length === 0
                  ? 'Use the form above to record the first case.'
                  : 'Try a different name or number, or choose "All".'
              }
            />
          ) : (
            <>
              <Box sx={{ overflowX: 'auto' }}>
                <table className="hjm-table">
                  <thead>
                    <tr>
                      <th scope="col">Case no.</th>
                      <th scope="col">Patient</th>
                      <th scope="col">Dentist</th>
                      <th scope="col">Received</th>
                      <th scope="col">Due</th>
                      <th scope="col">Status</th>
                      <th scope="col">
                        <span style={{ position: 'absolute', left: -9999 }}>Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.slice(0, visible).map((o) => {
                      const meta = getStatusMeta(o.jobOrderStatus)
                      return (
                        <tr key={o.jobOrderID}>
                          <td style={{ fontWeight: 800, color: c.primary }}>#{o.jobOrderID}</td>
                          <td style={{ fontWeight: 600 }}>
                            {o.patientName || 'Not recorded'}
                            {o.jobOrderDescription && (
                              <Box sx={{ fontWeight: 400, fontSize: '0.88rem', color: c.textSoft }}>{o.jobOrderDescription}</Box>
                            )}
                          </td>
                          <td>{clientName(o.clientID)}</td>
                          <td style={{ color: c.textSoft }}>{formatDate(o.dateAdded)}</td>
                          <td style={{ color: c.textSoft }}>{formatDate(o.dueDate)}</td>
                          <td>
                            <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <Button
                              variant="danger"
                              size="md"
                              aria-label={`Delete case ${o.jobOrderID}`}
                              onClick={() => setToDelete(o)}
                              icon={<Trash2 size={18} aria-hidden />}
                            >
                              Delete
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  padding: '16px 24px',
                  borderTop: `1px solid ${c.border}`,
                  color: c.textSoft,
                }}
              >
                <span>
                  Showing {Math.min(visible, filteredOrders.length)} of {filteredOrders.length} cases
                </span>
                {visible < filteredOrders.length && (
                  <Button variant="secondary" size="md" onClick={() => setVisible((v) => v + 8)}>
                    Show more cases
                  </Button>
                )}
              </Box>
            </>
          )}
        </Card>
      </Box>

      <ConfirmDialog
        open={!!toDelete}
        danger
        title={`Delete case #${toDelete?.jobOrderID ?? ''}?`}
        message={
          <>
            This will permanently remove the case for <b>{toDelete?.patientName || 'this patient'}</b>. It cannot be
            undone.
          </>
        }
        confirmLabel={deleting ? 'Deleting…' : 'Yes, delete it'}
        cancelLabel="No, keep it"
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setToDelete(null)}
      />

      <Dialog open={enlarged} onClose={() => setEnlarged(false)} maxWidth="md" fullWidth>
        <DialogContent sx={{ textAlign: 'center', position: 'relative' }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
            <Button variant="secondary" size="md" onClick={() => setEnlarged(false)} icon={<X size={18} aria-hidden />}>
              Close
            </Button>
          </Box>
          {attachment?.url && (
            <img src={attachment.url} alt="Enlarged attachment" style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: 12 }} />
          )}
        </DialogContent>
      </Dialog>

      {toast}
    </Box>
  )
}

export default DashboardIn
