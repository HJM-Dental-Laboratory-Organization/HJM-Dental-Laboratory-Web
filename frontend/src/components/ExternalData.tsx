import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Box } from '@mui/material'
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  Building2,
  Phone,
  MapPin,
  Tag,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import DashboardPrices from './DashboardPrices'
import { clinicService, clientService } from '../services'
import { useDesign } from '../theme/design'
import {
  Button,
  Field,
  Modal,
  ConfirmDialog,
  SkeletonRows,
  useToast,
  Pagination,
} from '../shared/ui'
import type { Clinic } from '../types/api'

const toList = (res: any): any[] =>
  Array.isArray(res?.data)
    ? res.data
    : Array.isArray(res?.value)
      ? res.value
      : Array.isArray(res)
        ? res
        : []

const GRID_COLS = {
  xs: '1fr',
  md: '1.2fr 1.2fr 1.3fr 1fr auto',
}

const ExternalData: React.FC = () => {
  const { c, fonts } = useDesign()
  const { show, toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') === 'prices' ? 'prices' : 'clinics'

  const [clinics, setClinics] = useState<Clinic[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<'name-asc' | 'name-desc' | 'dentist'>('name-asc')
  const [currentPage, setCurrentPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Clinic | null>(null)
  const [formData, setFormData] = useState({
    clinicName: '',
    dentistName: '',
    clinicAddress: '',
    phone: '',
    email: '',
  })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Clinic | null>(null)

  const fetchClinics = useCallback(async () => {
    setLoading(true)
    try {
      const [clinicsRes, clientsRes] = await Promise.all([
        clinicService.getAll().catch(() => null),
        clientService.getAll().catch(() => null),
      ])
      const clinicRows = toList(clinicsRes)
      if (clinicRows.length > 0) {
        setClinics(clinicRows)
      } else {
        const clientRows = toList(clientsRes).map((cl: any) => ({
          clinicID: cl.clientID,
          clinicName: cl.clinicName || cl.clientName || `Clinic #${cl.clientID}`,
          dentistName: cl.clientName || 'Partner Dentist',
          clinicAddress: cl.clinicAddress || 'On file',
          phone: cl.contactInfo || '',
          email: cl.email || '',
        }))
        setClinics(clientRows)
      }
    } catch {
      show('Failed to load partner clinics.', 'error')
    } finally {
      setLoading(false)
    }
  }, [show])

  useEffect(() => {
    fetchClinics()
  }, [fetchClinics])

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase().trim()
    const list = !q
      ? clinics
      : clinics.filter(
          (cl) =>
            (cl.clinicName || '').toLowerCase().includes(q) ||
            (cl.dentistName || '').toLowerCase().includes(q) ||
            (cl.clinicAddress || '').toLowerCase().includes(q) ||
            (cl.phone || '').toLowerCase().includes(q)
        )
    return [...list].sort((a, b) => {
      if (sortBy === 'name-desc') {
        return (b.clinicName || '').localeCompare(a.clinicName || '')
      }
      if (sortBy === 'dentist') {
        return (a.dentistName || '').localeCompare(b.dentistName || '')
      }
      return (a.clinicName || '').localeCompare(b.clinicName || '')
    })
  }, [clinics, searchTerm, sortBy])

  const pageSize = 8
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const openAdd = () => {
    setEditing(null)
    setFormData({
      clinicName: '',
      dentistName: '',
      clinicAddress: '',
      phone: '',
      email: '',
    })
    setModalOpen(true)
  }

  const openEdit = (cl: Clinic) => {
    setEditing(cl)
    setFormData({
      clinicName: cl.clinicName || '',
      dentistName: cl.dentistName || '',
      clinicAddress: cl.clinicAddress || '',
      phone: cl.phone || '',
      email: cl.email || '',
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!formData.clinicName.trim()) {
      show('Clinic name is required.', 'error')
      return
    }
    setSaving(true)
    try {
      const payload = {
        clinicName: formData.clinicName.trim(),
        clinicAddress: formData.clinicAddress.trim() || null,
        dentistName: formData.dentistName.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        email: formData.email.trim() || undefined,
      }
      if (editing) {
        await clinicService.update(editing.clinicID, payload)
        show(`Updated ${payload.clinicName}.`, 'success')
      } else {
        await clinicService.create(payload)
        show(`Added ${payload.clinicName}.`, 'success')
      }
      setModalOpen(false)
      await fetchClinics()
    } catch {
      show('Failed to save clinic record.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await clinicService.delete(deleteTarget.clinicID)
      show(`Removed ${deleteTarget.clinicName}.`, 'info')
      setDeleteTarget(null)
      await fetchClinics()
    } catch {
      show('Cannot delete clinic linked to active cases.', 'error')
      setDeleteTarget(null)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <DashboardHeader
        title="Partner Clinics & Lab Rates"
        subtitle="Manage partner dental clinics, lead dentists, contact details, and standard lab rates"
        action={null}
      />

      {/* Section Tabs */}
      <Box
        sx={{
          display: 'inline-flex',
          alignSelf: 'flex-start',
          gap: '4px',
          p: '4px',
          bgcolor: c.surface,
          borderRadius: '12px',
          border: `1px solid ${c.border}`,
        }}
      >
        {[
          { key: 'clinics', label: 'Partner Clinics', icon: Building2 },
          { key: 'prices', label: 'Price List', icon: Tag },
        ].map(({ key, label, icon: Icon }) => {
          const active = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSearchParams(key === 'prices' ? { tab: 'prices' } : {})}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.86rem',
                minHeight: 38,
                backgroundColor: active ? c.primary : 'transparent',
                color: active ? '#FFFFFF' : c.textSoft,
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          )
        })}
      </Box>

      {activeTab === 'prices' ? (
        <DashboardPrices embedded />
      ) : (
        <>

      {/* Search & Add Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          p: '14px 18px',
          bgcolor: c.surface,
          borderRadius: '14px',
          border: `1px solid ${c.border}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 220 }}>
          <Search size={18} style={{ color: c.textSoft }} />
          <input
            type="text"
            className="hjm-input"
            style={{ border: 'none', background: 'transparent', padding: '4px 0', boxShadow: 'none' }}
            placeholder="Search by clinic, dentist, address, or phone..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
          />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <select
            aria-label="Sort clinics"
            className="hjm-input"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as 'name-asc' | 'name-desc' | 'dentist')
              setCurrentPage(1)
            }}
            style={{ width: 'auto', minWidth: 165, height: 42, padding: '0 10px' }}
          >
            <option value="name-asc">Clinic: A → Z</option>
            <option value="name-desc">Clinic: Z → A</option>
            <option value="dentist">Dentist: A → Z</option>
          </select>
          <Button variant="primary" size="md" icon={<Plus size={16} />} onClick={openAdd} style={{ minHeight: 44 }}>
            Add Clinic / Dentist
          </Button>
        </Box>
      </Box>

      {/* Directory Table */}
      {loading ? (
        <SkeletonRows count={5} variant="clinics" />
      ) : paginated.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            p: '48px 24px',
            bgcolor: c.surface,
            borderRadius: '16px',
            border: `1px solid ${c.border}`,
          }}
        >
          <Building2 size={38} style={{ color: c.textMute, margin: '0 auto 10px' }} />
          <Box sx={{ fontWeight: 600, color: c.text }}>No partner clinics found</Box>
          <Box sx={{ fontSize: '0.84rem', color: c.textSoft, mt: '4px' }}>
            Try adjusting your search or add a new partner clinic.
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            bgcolor: c.surface,
            border: `1px solid ${c.border}`,
            borderRadius: '16px',
            overflow: 'hidden',
          }}
        >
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
              color: c.textMute,
            }}
          >
            <span>Clinic Name</span>
            <span>Lead Dentist</span>
            <span>Address</span>
            <span>Contact</span>
            <span style={{ textAlign: 'right' }}>Actions</span>
          </Box>

          {paginated.map((cl, idx) => {
            const isLast = idx === paginated.length - 1
            return (
              <Box
                key={cl.clinicID}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: GRID_COLS,
                  alignItems: { md: 'center' },
                  gap: { xs: '8px', md: '16px' },
                  px: { xs: '16px', md: '20px' },
                  py: '11px',
                  borderBottom: isLast ? 'none' : `1px solid ${c.border}`,
                }}
              >
                <Box sx={{ fontWeight: 700, color: c.text, fontFamily: fonts.display }}>
                  {cl.clinicName}
                </Box>
                <Box sx={{ fontSize: '0.88rem', color: c.textSoft }}>
                  {cl.dentistName || '—'}
                </Box>
                <Box sx={{ fontSize: '0.84rem', color: c.textSoft, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={14} style={{ color: c.primary, flexShrink: 0 }} />
                  <span>{cl.clinicAddress || 'On file'}</span>
                </Box>
                <Box sx={{ fontSize: '0.84rem', color: c.textSoft, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={14} style={{ color: c.primary, flexShrink: 0 }} />
                  <span>{cl.phone || cl.email || 'On file'}</span>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <Button variant="secondary" size="md" icon={<Edit3 size={14} />} onClick={() => openEdit(cl)} style={{ minHeight: 40 }}>
                    Edit
                  </Button>
                  <Button variant="danger" size="md" icon={<Trash2 size={14} />} onClick={() => setDeleteTarget(cl)} style={{ minHeight: 40 }}>
                    Delete
                  </Button>
                </Box>
              </Box>
            )
          })}
        </Box>
      )}

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </Box>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Partner Clinic' : 'Add Partner Clinic'}
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" disabled={saving} onClick={handleSave}>
              {saving ? 'Saving...' : 'Save Clinic'}
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Clinic Name" required>
            <input
              type="text"
              className="hjm-input"
              value={formData.clinicName}
              onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
              placeholder="e.g. Smile Dental Care"
            />
          </Field>
          <Field label="Lead Dentist">
            <input
              type="text"
              className="hjm-input"
              value={formData.dentistName}
              onChange={(e) => setFormData({ ...formData, dentistName: e.target.value })}
              placeholder="e.g. Dr. John Doe"
            />
          </Field>
          <Field label="Clinic Address">
            <input
              type="text"
              className="hjm-input"
              value={formData.clinicAddress}
              onChange={(e) => setFormData({ ...formData, clinicAddress: e.target.value })}
              placeholder="Street, Building, City"
            />
          </Field>
          <Field label="Contact Phone">
            <input
              type="text"
              className="hjm-input"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="e.g. +63 917 123 4567"
            />
          </Field>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Partner Clinic?"
        message={`Remove ${deleteTarget?.clinicName}?`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {toast}
        </>
      )}
    </div>
  )
}

export default ExternalData
