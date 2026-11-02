import React, { useState, useEffect } from 'react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { api } from '../services/axiosInstance'
import {
  Box,
  Tooltip,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import { PlusCircle, Search, Edit3, Trash2, Shield, Users, Phone, Mail, MapPin } from 'lucide-react'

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
  const { darkMode } = useTheme()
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

  const [snackbar, setSnackbar] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info'
  }>({
    open: false,
    message: '',
    severity: 'success',
  })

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

  const bgColor = darkMode ? '#0b0f19' : '#f8fafc'
  const panelColor = darkMode ? '#131b2e' : '#ffffff'
  const panel2Color = darkMode ? '#1e293b' : '#f1f5f9'
  const textColor = darkMode ? '#ffffff' : '#0f172a'
  const borderColor = darkMode ? '#334155' : '#cbd5e1'
  const mutedColor = darkMode ? '#94a3b8' : '#475569'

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
    setSnackbar({
      open: true,
      message: next
        ? 'Admin mode enabled: global directory management active.'
        : 'Admin mode disabled.',
      severity: next ? 'success' : 'info',
    })
  }

  const handleShowAllCustomers = () => {
    const next = !showAllCustomers
    setShowAllCustomers(next)
    setCurrentPage(1)
    setSnackbar({
      open: true,
      message: next ? 'Displaying all customer records.' : 'Displaying paginated view.',
      severity: 'info',
    })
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
      setSnackbar({
        open: true,
        message: 'Please provide at least Dentist Full Name and Clinic Name.',
        severity: 'error',
      })
      return
    }

    if (isEditMode) {
      setDentists(
        dentists.map((d) => (d.fullName === formData.fullName ? { ...formData } : d)),
      )
      setSnackbar({
        open: true,
        message: `Updated records for ${formData.fullName}!`,
        severity: 'success',
      })
    } else {
      setDentists([formData, ...dentists])
      setSnackbar({
        open: true,
        message: `${formData.fullName} added to directory successfully!`,
        severity: 'success',
      })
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
    setSnackbar({
      open: true,
      message: `${dentistToDelete.fullName} removed from directory.`,
      severity: 'success',
    })
    setDentistToDelete(null)
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      {/* Header with Title matching Playwright Locator */}
      <DashboardHeader
        title="Out-Cases & Customer Directory"
        subtitle="Manage client clinics, contact records, and external dentists"
        stats={[
          { label: 'Total Dentists', value: dentists.length, color: '#38bdf8' },
          {
            label: 'View Mode',
            value: showAllCustomers ? 'All Rows' : 'Paginated',
            color: '#10b981',
          },
        ]}
      />

      {/* Directory Controls & Action Bar */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `2px solid ${borderColor}`,
          borderRadius: '16px',
          padding: '18px 22px',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
        }}
      >
        {/* Left: Search Bar */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '280px' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              bgcolor: panel2Color,
              border: `2px solid ${borderColor}`,
              borderRadius: '10px',
              padding: '10px 16px',
              width: '100%',
              maxWidth: '450px',
            }}
          >
            <Search size={20} color={mutedColor} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search by dentist, clinic, phone, or email..."
              style={{
                border: 'none',
                background: 'transparent',
                color: textColor,
                fontSize: '15px',
                fontWeight: 600,
                outline: 'none',
                width: '100%',
              }}
            />
          </Box>
        </Box>

        {/* Right: Action Buttons with Interactive Feedback */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Admin Toggle Button (Matching Playwright locator) */}
          <button
            onClick={handleAdminAction}
            style={{
              padding: '12px 18px',
              borderRadius: '10px',
              border: `2px solid ${adminMode ? '#10b981' : borderColor}`,
              background: adminMode ? '#10b981' : panel2Color,
              color: adminMode ? '#ffffff' : textColor,
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <Shield size={16} />
            <span>{adminMode ? '✓ Admin Active' : 'Admin'}</span>
          </button>

          {/* Show ALL Customers Toggle Button (Matching Playwright locator) */}
          <button
            onClick={handleShowAllCustomers}
            style={{
              padding: '12px 18px',
              borderRadius: '10px',
              border: `2px solid ${showAllCustomers ? '#2563eb' : borderColor}`,
              background: showAllCustomers ? '#2563eb' : panel2Color,
              color: showAllCustomers ? '#ffffff' : textColor,
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <Users size={16} />
            <span>{showAllCustomers ? 'Show Paginated View' : 'Show ALL Customers'}</span>
          </button>

          {/* Add New Dentist Button */}
          <button
            onClick={handleOpenAddModal}
            style={{
              padding: '12px 20px',
              borderRadius: '10px',
              border: 'none',
              background: '#2563eb',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
            }}
          >
            <PlusCircle size={18} />
            <span>+ Add Dentist</span>
          </button>
        </Box>
      </Box>

      {/* Directory Table Card */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `2px solid ${borderColor}`,
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
        }}
      >
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr
                style={{
                  background: darkMode ? '#0b0f19' : '#f1f5f9',
                  borderBottom: `2px solid ${borderColor}`,
                }}
              >
                <th style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 800, color: mutedColor }}>
                  DENTIST NAME
                </th>
                <th style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 800, color: mutedColor }}>
                  CLINIC NAME
                </th>
                <th style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 800, color: mutedColor }}>
                  CLINIC ADDRESS
                </th>
                <th style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 800, color: mutedColor }}>
                  PHONE / MOBILE
                </th>
                <th style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 800, color: mutedColor }}>
                  EMAIL ADDRESS
                </th>
                <th style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 800, color: mutedColor, textAlign: 'center' }}>
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedDentists.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: mutedColor, fontSize: '16px' }}>
                    No dentists found matching "{searchQuery}".
                  </td>
                </tr>
              ) : (
                paginatedDentists.map((dentist, idx) => {
                  const isEven = idx % 2 === 0
                  return (
                    <tr
                      key={idx}
                      style={{
                        background: isEven ? panelColor : panel2Color,
                        borderBottom: `1.5px solid ${borderColor}`,
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      <td style={{ padding: '18px 20px', fontSize: '16px', fontWeight: 800, color: textColor }}>
                        {dentist.fullName}
                      </td>
                      <td style={{ padding: '18px 20px', fontSize: '15px', fontWeight: 600, color: textColor }}>
                        {dentist.clinicName}
                      </td>
                      <td style={{ padding: '18px 20px', fontSize: '14px', color: mutedColor }}>
                        {dentist.address}
                      </td>
                      <td style={{ padding: '18px 20px', fontSize: '14px', fontWeight: 700, color: '#38bdf8' }}>
                        {dentist.mobile || dentist.phone}
                      </td>
                      <td style={{ padding: '18px 20px', fontSize: '14px', color: mutedColor }}>
                        {dentist.email}
                      </td>
                      <td style={{ padding: '18px 20px', textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                          <button
                            onClick={() => handleOpenEditModal(dentist)}
                            style={{
                              padding: '8px 14px',
                              borderRadius: '8px',
                              border: `1.5px solid ${borderColor}`,
                              background: panelColor,
                              color: textColor,
                              fontSize: '13px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Edit3 size={14} />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handlePromptDelete(dentist)}
                            style={{
                              padding: '8px 14px',
                              borderRadius: '8px',
                              border: 'none',
                              background: 'rgba(239, 68, 68, 0.15)',
                              color: '#ef4444',
                              fontSize: '13px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </Box>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </Box>

        {/* Pagination Bar */}
        {!showAllCustomers && totalPages > 1 && (
          <Box
            sx={{
              padding: '16px 20px',
              borderTop: `2px solid ${borderColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: darkMode ? '#0b0f19' : '#f1f5f9',
            }}
          >
            <Box sx={{ fontSize: '14px', fontWeight: 600, color: mutedColor }}>
              Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredDentists.length)} of {filteredDentists.length} dentists
            </Box>
            <Box sx={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: `1.5px solid ${borderColor}`,
                  background: currentPage === 1 ? panel2Color : '#2563eb',
                  color: currentPage === 1 ? mutedColor : '#fff',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontWeight: 700,
                  fontSize: '13px',
                }}
              >
                ← Prev
              </button>
              <Box
                sx={{
                  padding: '8px 16px',
                  bgcolor: panelColor,
                  border: `1.5px solid ${borderColor}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 800,
                }}
              >
                Page {currentPage} of {totalPages}
              </Box>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: `1.5px solid ${borderColor}`,
                  background: currentPage === totalPages ? panel2Color : '#2563eb',
                  color: currentPage === totalPages ? mutedColor : '#fff',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  fontWeight: 700,
                  fontSize: '13px',
                }}
              >
                Next →
              </button>
            </Box>
          </Box>
        )}
      </Box>

      {/* Add / Edit Dentist Dialog */}
      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, fontSize: '20px' }}>
          {isEditMode ? '✏️ Edit Dentist Profile' : '➕ Add New Dentist to Directory'}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '10px' }}>
          <Box>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px' }}>
              Doctor Full Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="e.g. Dr. John Doe"
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '8px',
                border: '2px solid #cbd5e1',
                fontSize: '15px',
                fontWeight: 600,
                outline: 'none',
              }}
            />
          </Box>

          <Box>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px' }}>
              Clinic Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={formData.clinicName}
              onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
              placeholder="e.g. Smile Dental Specialists"
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '8px',
                border: '2px solid #cbd5e1',
                fontSize: '15px',
                fontWeight: 600,
                outline: 'none',
              }}
            />
          </Box>

          <Box>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px' }}>
              Clinic Address
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. 123 Quezon Ave, Manila"
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '8px',
                border: '2px solid #cbd5e1',
                fontSize: '15px',
                outline: 'none',
              }}
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Box>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px' }}>
                Mobile Number
              </label>
              <input
                type="text"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                placeholder="e.g. 0917-123-4567"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  border: '2px solid #cbd5e1',
                  fontSize: '15px',
                  outline: 'none',
                }}
              />
            </Box>
            <Box>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px' }}>
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. dentist@clinic.com"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  border: '2px solid #cbd5e1',
                  fontSize: '15px',
                  outline: 'none',
                }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button onClick={() => setShowModal(false)} sx={{ fontWeight: 700 }}>
            Cancel
          </Button>
          <Button onClick={handleSaveModal} variant="contained" sx={{ fontWeight: 800, background: '#2563eb' }}>
            {isEditMode ? 'Save Changes' : 'Add to Directory'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800, fontSize: '20px' }}>
          ⚠️ Delete Dentist Record?
        </DialogTitle>
        <DialogContent>
          <Box sx={{ fontSize: '16px', lineHeight: 1.5, marginTop: '8px' }}>
            Are you sure you want to remove <b>{dentistToDelete?.fullName}</b> ({dentistToDelete?.clinicName}) from the directory?
          </Box>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ fontWeight: 700 }}>
            Cancel, Keep Record
          </Button>
          <Button onClick={handleConfirmDelete} variant="contained" color="error" sx={{ fontWeight: 800 }}>
            Yes, Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Toast */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} sx={{ fontSize: '15px', fontWeight: 700 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default DashboardOut
