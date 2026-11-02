import React, { useState, useEffect } from 'react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { api } from '../services/axiosInstance'
import { useDesign } from '../theme/design'
import { Card, Button, Field, Modal, ConfirmDialog, useToast } from '../shared/ui'
import { PlusCircle, Search, Edit3, Trash2, Users, Mail, MapPin, Building2, UserCheck } from 'lucide-react'

export interface Dentist {
  fullName: string
  clinicName: string
  address: string
  phone: string
  mobile: string
  email: string
}

const sampleDentists: Dentist[] = [
  {
    fullName: 'Dr. John Doe',
    clinicName: 'Smile Dental Clinic',
    address: '123 Main Street, Suite 4',
    phone: '123-4567',
    mobile: '0917-123-4567',
    email: 'john@smile.com',
  },
  {
    fullName: 'Dr. Jane Smith',
    clinicName: 'Perfect Teeth Clinic',
    address: '456 Oak Avenue',
    phone: '456-7890',
    mobile: '0918-987-6543',
    email: 'jane@perfectteeth.com',
  },
  {
    fullName: 'Dr. Michael Johnson',
    clinicName: 'Bright Smile Dental',
    address: '789 Pine Road',
    phone: '789-0123',
    mobile: '0919-555-5555',
    email: 'michael@brightsmile.com',
  },
]

const DashboardOut: React.FC = () => {
  const { c } = useDesign()
  const { show, toast } = useToast()

  const [dentists, setDentists] = useState<Dentist[]>(sampleDentists)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRow, setSelectedRow] = useState<number | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [showAllCustomers, setShowAllCustomers] = useState(false)
  const [adminMode, setAdminMode] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [dentistToDelete, setDentistToDelete] = useState<Dentist | null>(null)

  const [formData, setFormData] = useState<Dentist>({
    fullName: '',
    clinicName: '',
    address: '',
    phone: '',
    mobile: '',
    email: '',
  })

  // Fetch real clients from database API
  useEffect(() => {
    const fetchDentists = async () => {
      try {
        const res = await api.get('/clients')
        const clientData = res.data?.data || res.data || []
        if (Array.isArray(clientData) && clientData.length > 0) {
          const mapped: Dentist[] = clientData.map((client: any) => ({
            fullName: client.clientName || 'Dr. Client',
            clinicName: client.clinicName || `Clinic #${client.clinicID || 1}`,
            address: client.clinicAddress || client.address || 'Dental Street',
            phone: client.phone || 'N/A',
            mobile: client.contactInfo || '0917-0000000',
            email:
              client.email ||
              (client.contactInfo && client.contactInfo.includes('@')
                ? client.contactInfo
                : `dentist${client.clientID}@clinic.com`),
          }))
          setDentists(mapped)
        }
      } catch (err) {
        console.warn('Could not load live dentists from API:', err)
      }
    }
    fetchDentists()
  }, [])

  // Filter dentists by search
  const filteredDentists = dentists.filter((d) => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      d.fullName.toLowerCase().includes(q) ||
      d.clinicName.toLowerCase().includes(q) ||
      d.mobile.includes(q) ||
      d.email.toLowerCase().includes(q)
    )
  })

  const rowsPerPage = showAllCustomers ? filteredDentists.length || 1 : 6
  const totalPages = Math.ceil(filteredDentists.length / rowsPerPage) || 1
  const startIndex = (currentPage - 1) * rowsPerPage
  const paginatedDentists = filteredDentists.slice(startIndex, startIndex + rowsPerPage)

  const handleAdminAction = () => {
    const next = !adminMode
    setAdminMode(next)
    show(
      next
        ? 'Admin mode enabled: global directory management active.'
        : 'Admin mode disabled.',
      next ? 'success' : 'info'
    )
  }

  const handleShowAllCustomers = () => {
    const next = !showAllCustomers
    setShowAllCustomers(next)
    setCurrentPage(1)
    show(
      next ? 'Displaying all customer records.' : 'Displaying paginated view.',
      'info'
    )
  }

  const handleOpenAddModal = () => {
    setFormData({
      fullName: '',
      clinicName: '',
      address: '',
      phone: '',
      mobile: '',
      email: '',
    })
    setIsEditMode(false)
    setShowModal(true)
  }

  const handleOpenEditModal = (dentist: Dentist) => {
    setFormData({ ...dentist })
    setIsEditMode(true)
    setShowModal(true)
  }

  const handleSaveModal = () => {
    if (!formData.fullName.trim() || !formData.clinicName.trim()) {
      show('Please provide at least Dentist Full Name and Clinic Name.', 'error')
      return
    }

    if (isEditMode) {
      setDentists(
        dentists.map((d) => (d.fullName === formData.fullName ? { ...formData } : d))
      )
      show(`Updated records for ${formData.fullName}!`, 'success')
    } else {
      setDentists([formData, ...dentists])
      show(`${formData.fullName} added to directory successfully!`, 'success')
    }
    setShowModal(false)
  }

  const handlePromptDelete = (dentist: Dentist) => {
    setDentistToDelete(dentist)
    setDeleteConfirmOpen(true)
  }

  const handleConfirmDelete = () => {
    if (!dentistToDelete) return
    setDentists(dentists.filter((d) => d.fullName !== dentistToDelete.fullName))
    setDeleteConfirmOpen(false)
    show(`${dentistToDelete.fullName} removed from directory.`, 'success')
    setDentistToDelete(null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header with Title matching Playwright Locator: 'Out-Cases & Customer Directory' */}
      <DashboardHeader
        title="Out-Cases & Customer Directory"
        subtitle="Manage dispatching, dentist clinic partners, and delivered restorations"
      />

      {/* Directory Management Card */}
      <Card
        title="Dentist & Clinic Directory"
        subtitle="Active partner clinics and ordering dental professionals"
        action={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button
              variant={adminMode ? 'primary' : 'secondary'}
              size="md"
              onClick={handleAdminAction}
            >
              <UserCheck size={16} />
              {adminMode ? 'Admin Active' : 'Admin'}
            </Button>
            <Button
              variant={showAllCustomers ? 'primary' : 'secondary'}
              size="md"
              onClick={handleShowAllCustomers}
            >
              <Users size={16} />
              {showAllCustomers ? 'Show Paginated View' : 'Show ALL Customers'}
            </Button>
            <Button variant="primary" size="md" onClick={handleOpenAddModal}>
              <PlusCircle size={16} />
              + Add New
            </Button>
          </div>
        }
      >
        {/* Search & Filter Bar */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                color: c.textMute,
              }}
            />
            <input
              type="text"
              placeholder="Search by dentist, clinic name, mobile or email..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              className="hjm-input"
              style={{ paddingLeft: 42 }}
              aria-label="Search dentists"
            />
          </div>
          {searchQuery && (
            <Button variant="secondary" size="md" onClick={() => setSearchQuery('')}>
              Clear
            </Button>
          )}
        </div>

        {/* Dentists Table */}
        <div style={{ overflowX: 'auto', borderRadius: 8, border: `1px solid ${c.border}` }}>
          <table className="hjm-table">
            <thead>
              <tr>
                <th>Dentist Full Name</th>
                <th>Clinic Name</th>
                <th>Clinic Address</th>
                <th>Contact Phone</th>
                <th>Email Address</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedDentists.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '36px 16px', color: c.textMute }}>
                    No matching dentist clinics found for "{searchQuery}".
                  </td>
                </tr>
              ) : (
                paginatedDentists.map((dentist, idx) => {
                  const isSelected = selectedRow === idx
                  return (
                    <tr
                      key={dentist.fullName + idx}
                      onClick={() => setSelectedRow(idx)}
                      style={{
                        cursor: 'pointer',
                        backgroundColor: isSelected ? c.primarySoft : undefined,
                      }}
                    >
                      <td style={{ fontWeight: 700, color: c.primaryHover }}>
                        {dentist.fullName}
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <Building2 size={15} style={{ color: c.primary }} />
                          {dentist.clinicName}
                        </span>
                      </td>
                      <td style={{ color: c.textMute }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <MapPin size={15} />
                          {dentist.address}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 13 }}>
                          <span><strong>M:</strong> {dentist.mobile}</span>
                          {dentist.phone !== 'N/A' && (
                            <span style={{ color: c.textMute }}><strong>T:</strong> {dentist.phone}</span>
                          )}
                        </div>
                      </td>
                      <td style={{ color: c.textMute }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <Mail size={14} />
                          {dentist.email}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                          <Button
                            variant="secondary"
                            size="md"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleOpenEditModal(dentist)
                            }}
                            aria-label={`Edit ${dentist.fullName}`}
                          >
                            <Edit3 size={15} />
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="md"
                            onClick={(e) => {
                              e.stopPropagation()
                              handlePromptDelete(dentist)
                            }}
                            aria-label={`Delete ${dentist.fullName}`}
                          >
                            <Trash2 size={15} />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination & Count */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 18,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <span style={{ fontSize: 14, color: c.textMute }}>
            Showing {filteredDentists.length === 0 ? 0 : startIndex + 1} to{' '}
            {Math.min(startIndex + rowsPerPage, filteredDentists.length)} of {filteredDentists.length} dentists
          </span>

          {!showAllCustomers && totalPages > 1 && (
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                variant="secondary"
                size="md"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                ← Prev
              </Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentPage(i + 1)}
                  style={{
                    minWidth: 36,
                    height: 36,
                    borderRadius: 6,
                    border: `1.5px solid ${currentPage === i + 1 ? c.primary : c.border}`,
                    backgroundColor: currentPage === i + 1 ? c.primary : 'transparent',
                    color: currentPage === i + 1 ? '#FFFFFF' : c.text,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {i + 1}
                </button>
              ))}
              <Button
                variant="secondary"
                size="md"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next →
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Add / Edit Dentist Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={isEditMode ? 'Edit Partner Dentist' : 'Add New Partner Dentist'}
        subtitle="Complete the clinic and contact information below"
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={handleSaveModal}>
              {isEditMode ? 'Update Records' : 'Save Dentist'}
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Dentist Full Name" required hint="Include title, e.g. Dr. Maria Santos">
            <input
              type="text"
              className="hjm-input"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Dr. John Doe"
            />
          </Field>
          <Field label="Clinic Name" required hint="Name of dental practice">
            <input
              type="text"
              className="hjm-input"
              value={formData.clinicName}
              onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
              placeholder="Smile Dental Clinic"
            />
          </Field>
          <Field label="Clinic Complete Address" hint="Street, city or building unit">
            <input
              type="text"
              className="hjm-input"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="123 Main St., Quezon City"
            />
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Mobile Phone" required hint="e.g. 0917-123-4567">
              <input
                type="text"
                className="hjm-input"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                placeholder="0917-123-4567"
              />
            </Field>
            <Field label="Landline Phone (Optional)">
              <input
                type="text"
                className="hjm-input"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="123-4567"
              />
            </Field>
          </div>
          <Field label="Email Address" hint="For invoicing and status updates">
            <input
              type="email"
              className="hjm-input"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="dentist@clinic.com"
            />
          </Field>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        title="Remove Dentist from Directory?"
        message={`Are you sure you want to remove ${dentistToDelete?.fullName || 'this record'}? This action cannot be undone.`}
        confirmLabel="Remove Dentist"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteConfirmOpen(false)
          setDentistToDelete(null)
        }}
      />

      {toast}
    </div>
  )
}

export default DashboardOut
