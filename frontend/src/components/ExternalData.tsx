import React, { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button as MuiButton,
  TextField,
} from '@mui/material'
import { clinicService } from '../services'
import { useTheme } from '../context/ThemeContext'
import type { Clinic } from '../types/api'

type SortField = 'clinicName' | 'dentistName' | 'phone' | 'email' | 'clinicAddress'
type SortDirection = 'asc' | 'desc'

const ExternalData: React.FC = () => {
  const { darkMode } = useTheme()
  const [clinics, setClinics] = useState<Clinic[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<Clinic>>({})
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  })
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [sortField, setSortField] = useState<SortField>('clinicName')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const [viewMode, setViewMode] = useState<'table' | 'list'>('table')
  const itemsPerPage = 25

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const hoverColor = darkMode ? '#1d222b' : '#f1f4f9'
  const accentColor = '#2f7dff'

  useEffect(() => {
    fetchClinics()
  }, [])

  const fetchClinics = async () => {
    setLoading(true)
    try {
      const response = await clinicService.getAll()
      setClinics(response.value || [])
      setCurrentPage(1)
    } catch {
      setSnackbar({ open: true, message: 'Failed to load dentists', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  // Filter and sort clinics
  const processedClinics = useMemo(() => {
    const filtered = clinics.filter((clinic) => {
      const searchLower = searchTerm.toLowerCase()
      return (
        (clinic.clinicName || '').toLowerCase().includes(searchLower) ||
        (clinic.dentistName || '').toLowerCase().includes(searchLower) ||
        (clinic.phone || '').toLowerCase().includes(searchLower) ||
        (clinic.email || '').toLowerCase().includes(searchLower) ||
        (clinic.clinicAddress || '').toLowerCase().includes(searchLower)
      )
    })

    // Sort
    filtered.sort((a, b) => {
      const aVal = (a[sortField] || '').toString().toLowerCase()
      const bVal = (b[sortField] || '').toString().toLowerCase()
      const comparison = aVal.localeCompare(bVal)
      return sortDirection === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [clinics, searchTerm, sortField, sortDirection])

  // Pagination
  const totalPages = Math.ceil(processedClinics.length / itemsPerPage)
  const startIdx = (currentPage - 1) * itemsPerPage
  const paginatedClinics = processedClinics.slice(startIdx, startIdx + itemsPerPage)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
    setCurrentPage(1)
  }

  const filteredClinics = paginatedClinics

  const handleAddNew = () => {
    setFormData({
      clinicName: '',
      dentistName: '',
      clinicAddress: '',
      phone: '',
      email: '',
      status: 'active',
    })
    setIsAddingNew(true)
    setIsEditing(false)
    setSelectedClinic(null)
  }

  const handleEditClinic = () => {
    if (selectedClinic) {
      setFormData(selectedClinic)
      setIsEditing(true)
      setIsAddingNew(false)
    }
  }

  const handleSave = async () => {
    if (!formData.clinicName?.trim()) {
      setSnackbar({ open: true, message: 'Clinic name is required', severity: 'error' })
      return
    }

    try {
      if (isAddingNew) {
        const response = await clinicService.create({
          clinicName: formData.clinicName,
          clinicAddress: formData.clinicAddress || null,
        })
        setClinics([...clinics, response])
        setSnackbar({ open: true, message: 'Clinic added successfully', severity: 'success' })
      } else if (isEditing && selectedClinic) {
        const response = await clinicService.update(selectedClinic.clinicID, {
          clinicName: formData.clinicName,
          clinicAddress: formData.clinicAddress || null,
        })
        setClinics(clinics.map((c) => (c.clinicID === selectedClinic.clinicID ? response : c)))
        setSelectedClinic(response)
        setSnackbar({ open: true, message: 'Clinic updated successfully', severity: 'success' })
      }

      setIsAddingNew(false)
      setIsEditing(false)
      setFormData({})
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to save clinic'
      setSnackbar({ open: true, message: errorMessage, severity: 'error' })
    }
  }

  const handleDeleteClick = () => {
    if (selectedClinic) {
      setDeleteConfirmOpen(true)
    }
  }

  const handleConfirmDelete = () => {
    if (selectedClinic) {
      setClinics(clinics.filter((c) => c.clinicID !== selectedClinic.clinicID))
      setSelectedClinic(null)
      setIsEditing(false)
      setFormData({})
      setDeleteConfirmOpen(false)
      setSnackbar({ open: true, message: 'Clinic deleted successfully', severity: 'success' })
    }
  }

  const handleCancel = () => {
    setIsAddingNew(false)
    setIsEditing(false)
    setFormData({})
  }

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false })
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

  const getAvatarColor = (clinicID: number) => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F']
    return colors[clinicID % colors.length]
  }

  return (
    <Box
      sx={{
        bgcolor: bgColor,
        color: textColor,
        padding: '24px',
        minHeight: '100vh',
        width: '100%',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>Dentists</h1>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <button
            onClick={() => setViewMode('table')}
            style={{
              padding: '8px 12px',
              backgroundColor: viewMode === 'table' ? accentColor : panel2Color,
              color: viewMode === 'table' ? '#ffffff' : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            📊 Table
          </button>
          <button
            onClick={() => setViewMode('list')}
            style={{
              padding: '8px 12px',
              backgroundColor: viewMode === 'list' ? accentColor : panel2Color,
              color: viewMode === 'list' ? '#ffffff' : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            📋 List
          </button>
        </Box>
      </Box>

      {/* Toolbar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search by name, phone, email..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setCurrentPage(1)
          }}
          style={{
            flex: '1 1 300px',
            padding: '10px 14px',
            backgroundColor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '8px',
            color: textColor,
            fontFamily: 'inherit',
            fontSize: '13px',
            minWidth: '200px',
          }}
        />
        <button
          onClick={handleAddNew}
          disabled={isAddingNew || isEditing}
          style={{
            padding: '10px 16px',
            backgroundColor: accentColor,
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            cursor: isAddingNew || isEditing ? 'not-allowed' : 'pointer',
            fontSize: '13px',
            fontWeight: 600,
            opacity: isAddingNew || isEditing ? 0.6 : 1,
          }}
        >
          + Add Dentist
        </button>
      </Box>

      {/* Results Info */}
      <Box sx={{ mb: 2, fontSize: '13px', color: mutedColor }}>
        Showing {loading ? '0' : startIdx + 1} to{' '}
        {Math.min(startIdx + itemsPerPage, processedClinics.length)} of {processedClinics.length}{' '}
        dentists
      </Box>

      {/* Table View */}
      {viewMode === 'table' && (
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            overflow: 'hidden',
            mb: 3,
          }}
        >
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center', color: mutedColor }}>Loading dentists...</Box>
          ) : filteredClinics.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center', color: mutedColor }}>
              {searchTerm ? 'No dentists match your search' : 'No dentists added yet'}
            </Box>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr
                    style={{
                      borderBottom: `1px solid ${borderColor}`,
                      backgroundColor: panel2Color,
                    }}
                  >
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: mutedColor,
                        cursor: 'pointer',
                      }}
                      onClick={() => handleSort('clinicName')}
                    >
                      Clinic {sortField === 'clinicName' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: mutedColor,
                        cursor: 'pointer',
                      }}
                      onClick={() => handleSort('dentistName')}
                    >
                      Dentist {sortField === 'dentistName' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: mutedColor,
                        cursor: 'pointer',
                      }}
                      onClick={() => handleSort('phone')}
                    >
                      Phone {sortField === 'phone' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: mutedColor,
                        cursor: 'pointer',
                      }}
                      onClick={() => handleSort('email')}
                    >
                      Email {sortField === 'email' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: mutedColor,
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClinics.map((clinic) => (
                    <tr
                      key={clinic.clinicID}
                      style={{ borderBottom: `1px solid ${borderColor}` }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverColor)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                        <div style={{ fontWeight: 600 }}>{clinic.clinicName}</div>
                        <div style={{ fontSize: '12px', color: mutedColor }}>
                          {clinic.clinicAddress}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                        {clinic.dentistName || '-'}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                        {clinic.phone || '-'}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                        <a
                          href={`mailto:${clinic.email}`}
                          style={{ color: accentColor, textDecoration: 'none' }}
                        >
                          {clinic.email || '-'}
                        </a>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                        <button
                          onClick={() => {
                            setSelectedClinic(clinic)
                            setIsAddingNew(false)
                            setIsEditing(false)
                          }}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: accentColor,
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 500,
                          }}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Box>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 2,
            mb: 3,
          }}
        >
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center', color: mutedColor, gridColumn: '1/-1' }}>
              Loading dentists...
            </Box>
          ) : filteredClinics.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center', color: mutedColor, gridColumn: '1/-1' }}>
              {searchTerm ? 'No dentists match your search' : 'No dentists added yet'}
            </Box>
          ) : (
            filteredClinics.map((clinic) => (
              <Box
                key={clinic.clinicID}
                onClick={() => {
                  setSelectedClinic(clinic)
                  setIsAddingNew(false)
                  setIsEditing(false)
                }}
                sx={{
                  bgcolor: selectedClinic?.clinicID === clinic.clinicID ? hoverColor : panelColor,
                  border: `1px solid ${selectedClinic?.clinicID === clinic.clinicID ? accentColor : borderColor}`,
                  borderRadius: '12px',
                  padding: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: accentColor,
                    boxShadow: `0 4px 12px rgba(47, 125, 255, 0.1)`,
                  },
                }}
              >
                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: getAvatarColor(clinic.clinicID),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '16px',
                      flexShrink: 0,
                    }}
                  >
                    {getInitials(clinic.clinicName || '')}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
                      {clinic.clinicName}
                    </div>
                    <div style={{ fontSize: '12px', color: mutedColor }}>
                      {clinic.dentistName || 'No dentist name'}
                    </div>
                  </div>
                </div>
                {clinic.phone && (
                  <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '4px' }}>
                    📞 {clinic.phone}
                  </div>
                )}
                {clinic.email && (
                  <div style={{ fontSize: '12px', color: accentColor, marginBottom: '4px' }}>
                    ✉️ {clinic.email}
                  </div>
                )}
                {clinic.clinicAddress && (
                  <div style={{ fontSize: '12px', color: mutedColor }}>
                    📍 {clinic.clinicAddress}
                  </div>
                )}
              </Box>
            ))
          )}
        </Box>
      )}

      {/* Pagination */}
      {!loading && processedClinics.length > itemsPerPage && (
        <Box
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 3 }}
        >
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            style={{
              padding: '8px 12px',
              backgroundColor: currentPage === 1 ? panel2Color : accentColor,
              color: currentPage === 1 ? mutedColor : '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              fontSize: '12px',
              fontWeight: 600,
              opacity: currentPage === 1 ? 0.5 : 1,
            }}
          >
            ← Previous
          </button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum: number
            if (totalPages <= 5) {
              pageNum = i + 1
            } else if (currentPage <= 3) {
              pageNum = i + 1
            } else if (currentPage >= totalPages - 2) {
              pageNum = totalPages - 4 + i
            } else {
              pageNum = currentPage - 2 + i
            }
            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                style={{
                  padding: '8px 12px',
                  backgroundColor: currentPage === pageNum ? accentColor : panel2Color,
                  color: currentPage === pageNum ? '#ffffff' : textColor,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                {pageNum}
              </button>
            )
          })}
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            style={{
              padding: '8px 12px',
              backgroundColor: currentPage === totalPages ? panel2Color : accentColor,
              color: currentPage === totalPages ? mutedColor : '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              fontSize: '12px',
              fontWeight: 600,
              opacity: currentPage === totalPages ? 0.5 : 1,
            }}
          >
            Next →
          </button>
        </Box>
      )}

      {/* Detail Modal */}
      {selectedClinic && !isAddingNew && !isEditing && (
        <Dialog
          open={Boolean(selectedClinic)}
          onClose={() => setSelectedClinic(null)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: getAvatarColor(selectedClinic.clinicID),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '16px',
                }}
              >
                {getInitials(selectedClinic.clinicName || '')}
              </div>
              <Box>
                <Box sx={{ fontWeight: 600, fontSize: '16px' }}>{selectedClinic.clinicName}</Box>
                <Box sx={{ fontSize: '12px', color: mutedColor }}>
                  {selectedClinic.dentistName || 'No dentist'}
                </Box>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, display: 'grid', gap: 2 }}>
              {selectedClinic.phone && (
                <Box>
                  <Box sx={{ fontSize: '12px', color: mutedColor, mb: 0.5 }}>📞 Phone</Box>
                  <Box>{selectedClinic.phone}</Box>
                </Box>
              )}
              {selectedClinic.email && (
                <Box>
                  <Box sx={{ fontSize: '12px', color: mutedColor, mb: 0.5 }}>✉️ Email</Box>
                  <Box>{selectedClinic.email}</Box>
                </Box>
              )}
              {selectedClinic.clinicAddress && (
                <Box>
                  <Box sx={{ fontSize: '12px', color: mutedColor, mb: 0.5 }}>📍 Address</Box>
                  <Box>{selectedClinic.clinicAddress}</Box>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <button
              onClick={handleEditClinic}
              style={{
                padding: '8px 16px',
                backgroundColor: accentColor,
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              Edit
            </button>
            <button
              onClick={handleDeleteClick}
              style={{
                padding: '8px 16px',
                backgroundColor: '#ff4d4f',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              Delete
            </button>
            <MuiButton onClick={() => setSelectedClinic(null)}>Close</MuiButton>
          </DialogActions>
        </Dialog>
      )}

      {/* Edit Form Modal */}
      {(isAddingNew || isEditing) && (
        <Dialog open={isAddingNew || isEditing} onClose={handleCancel} maxWidth="sm" fullWidth>
          <DialogTitle>{isAddingNew ? 'Add New Dentist' : 'Edit Dentist'}</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'grid', gap: 2, pt: 2 }}>
              <TextField
                fullWidth
                label="Clinic Name *"
                value={formData.clinicName || ''}
                onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
                placeholder="Enter clinic name"
              />
              <TextField
                fullWidth
                label="Dentist Name"
                value={formData.dentistName || ''}
                onChange={(e) => setFormData({ ...formData, dentistName: e.target.value })}
                placeholder="e.g., Dr. John Doe"
              />
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g., 0917-123-4567"
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g., john@dental.com"
              />
              <TextField
                fullWidth
                label="Address"
                multiline
                rows={3}
                value={formData.clinicAddress || ''}
                onChange={(e) => setFormData({ ...formData, clinicAddress: e.target.value })}
                placeholder="Enter clinic address"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <MuiButton onClick={handleCancel}>Cancel</MuiButton>
            <MuiButton onClick={handleSave} variant="contained" color="primary">
              Save
            </MuiButton>
          </DialogActions>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Delete Dentist?</DialogTitle>
        <DialogContent>
          <p>Are you sure you want to delete {selectedClinic?.clinicName}?</p>
          <p style={{ color: mutedColor, fontSize: '12px' }}>This action cannot be undone.</p>
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setDeleteConfirmOpen(false)}>Cancel</MuiButton>
          <MuiButton onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </MuiButton>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ top: '24px !important', right: '24px !important', zIndex: 9999 }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity as any}
          sx={{
            width: '100%',
            fontSize: '0.92rem',
            fontWeight: 600,
            borderRadius: '12px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ExternalData
