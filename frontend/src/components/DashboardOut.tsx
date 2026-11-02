import React, { useState } from 'react'
import { Box, Tooltip, Snackbar, Alert } from '@mui/material'
import { useTheme } from '../context/ThemeContext'

interface Dentist {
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
    clinicName: 'Smile Dental',
    address: '123 Main St',
    phone: '123-4567',
    mobile: '0917-1234567',
    email: 'john@smile.com',
  },
  {
    fullName: 'Dr. Jane Smith',
    clinicName: 'Perfect Teeth Clinic',
    address: '456 Oak Ave',
    phone: '456-7890',
    mobile: '0918-9876543',
    email: 'jane@perfectteeth.com',
  },
  {
    fullName: 'Dr. Michael Johnson',
    clinicName: 'Bright Smile Dental',
    address: '789 Pine Rd',
    phone: '789-0123',
    mobile: '0919-5555555',
    email: 'michael@brightsmile.com',
  },
]

const DashboardOut: React.FC = () => {
  const { darkMode } = useTheme()
  const [dentists, setDentists] = useState<Dentist[]>(sampleDentists)
  const [hoveredRow, setHoveredRow] = useState<number | null>(null)
  const [selectedRow, setSelectedRow] = useState<number | null>(null)
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [showAllCustomers, setShowAllCustomers] = useState(false)
  const [formData, setFormData] = useState<Dentist>({
    fullName: '',
    clinicName: '',
    address: '',
    phone: '',
    mobile: '',
    email: '',
  })
  const rowsPerPage = showAllCustomers ? dentists.length : 10

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'
  const tableHeaderBg = darkMode ? '#1d222b' : '#f1f4f9'
  const tableRowBg = darkMode ? '#171a21' : '#ffffff'
  const tableRowAltBg = darkMode ? '#0f1115' : '#f1f4f9'

  const handleRowClick = (index: number) => {
    setSelectedRow(selectedRow === index ? null : index)
  }

  const handleAddDentist = () => {
    setIsEditMode(false)
    setFormData({
      fullName: '',
      clinicName: '',
      address: '',
      phone: '',
      mobile: '',
      email: '',
    })
    setShowModal(true)
  }

  const handleEditDentist = () => {
    if (selectedRow === null) {
      setSnackbar({ open: true, message: 'Please select a dentist to edit', severity: 'error' })
      return
    }
    setIsEditMode(true)
    setFormData(dentists[selectedRow])
    setShowModal(true)
  }

  const handleSaveDentist = () => {
    if (!formData.fullName.trim() || !formData.clinicName.trim()) {
      setSnackbar({
        open: true,
        message: 'Please fill in Full Name and Clinic Name',
        severity: 'error',
      })
      return
    }

    if (isEditMode && selectedRow !== null) {
      const updated = [...dentists]
      updated[selectedRow] = formData
      setDentists(updated)
      setSnackbar({
        open: true,
        message: `${formData.fullName} updated successfully`,
        severity: 'success',
      })
    } else {
      setDentists([...dentists, formData])
      setSnackbar({
        open: true,
        message: `${formData.fullName} added successfully`,
        severity: 'success',
      })
    }
    setShowModal(false)
    setSelectedRow(null)
  }

  const handleFormChange = (field: keyof Dentist, value: string) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleDeleteDentist = () => {
    if (selectedRow === null) {
      setSnackbar({ open: true, message: 'Please select a dentist to delete', severity: 'error' })
      return
    }
    const deleted = dentists[selectedRow].fullName
    setDentists(dentists.filter((_, i) => i !== selectedRow))
    setSelectedRow(null)
    setSnackbar({ open: true, message: `${deleted} has been deleted`, severity: 'success' })
  }

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false })
  }

  // Pagination calculations
  const totalPages = Math.ceil(dentists.length / rowsPerPage)
  const startIndex = (currentPage - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage
  const currentDentists = dentists.slice(startIndex, endIndex)

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
      setSelectedRow(null)
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
      setSelectedRow(null)
    }
  }

  const handlePageJump = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      setSelectedRow(null)
    }
  }

  const handleAdminAction = () => {
    setSnackbar({
      open: true,
      message: 'Admin privileges enabled. You can now manage all clinic data globally.',
      severity: 'success',
    })
  }

  const handleShowAllCustomers = () => {
    setShowAllCustomers(!showAllCustomers)
    setCurrentPage(1)
    setSelectedRow(null)
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      {/* Welcome Card */}
      <Box
        sx={{
          display: 'flex',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box>
            <p style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 500 }}>
              Welcome to Out-Cases!
            </p>
            <Box sx={{ display: 'flex', gap: '24px', marginTop: '6px' }}>
              <Box>
                <div style={{ fontSize: '13px', color: mutedColor }}>Out-Cases</div>
                <b
                  style={{
                    fontSize: '18px',
                    color: '#2f7dff',
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                  }}
                >
                  12
                </b>
              </Box>
              <Box>
                <div style={{ fontSize: '13px', color: mutedColor }}>In-Cases</div>
                <b
                  style={{
                    fontSize: '18px',
                    color: '#2f7dff',
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                  }}
                >
                  20
                </b>
              </Box>
            </Box>
          </Box>
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Ccircle cx='24' cy='24' r='20' fill='%23e7ecf3'/%3E%3C/svg%3E"
            alt="User"
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: panelColor,
              objectFit: 'cover',
            }}
          />
        </Box>
        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            fontSize: '22px',
            fontWeight: 700,
            color: '#2f7dff',
            minWidth: '160px',
            justifyContent: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          <span id="clock">--:--:--</span>
        </Box>
      </Box>

      {/* Out-Cases Table Section */}
      <Box
        sx={{
          bgcolor: panel2Color,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '18px 24px',
          marginBottom: '16px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '12px',
            flexWrap: 'wrap',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, letterSpacing: '0.3px' }}>
            Dentist
          </h3>
          <input
            type="text"
            placeholder="Search..."
            style={{
              flex: 1,
              maxWidth: '300px',
              padding: '8px 14px',
              borderRadius: '999px',
              border: `1px solid ${borderColor}`,
              background: panelColor,
              color: textColor,
              outline: 'none',
              fontFamily: 'inherit',
              fontSize: '14px',
            }}
          />
          <button
            onClick={handleAdminAction}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              border: 'none',
              background: '#2f7dff',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '13px',
              marginLeft: '8px',
            }}
          >
            Admin
          </button>
          <button
            onClick={handleShowAllCustomers}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              border: 'none',
              background: showAllCustomers ? '#39d98a' : '#2f7dff',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '13px',
              marginLeft: '8px',
            }}
          >
            {showAllCustomers ? 'Show Paginated View' : 'Show ALL Customers'}
          </button>
        </Box>

        <div style={{ marginBottom: '8px', color: mutedColor, fontSize: '13px' }}>
          Double click row to edit, right click column to sort
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginBottom: '12px',
          }}
        >
          <thead>
            <tr>
              {['Full Name', 'Clinic Name', 'Address', 'Phone', 'Mobile', 'Email'].map((header) => (
                <th
                  key={header}
                  style={{
                    border: `1px solid ${borderColor}`,
                    padding: '8px 10px',
                    textAlign: 'left',
                    fontSize: '13px',
                    background: panel2Color,
                    color: mutedColor,
                    fontWeight: 600,
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentDentists.map((dentist, idx) => {
              const actualIndex = startIndex + idx
              const isHovered = hoveredRow === idx
              const isSelected = selectedRow === idx
              const rowBg = isSelected
                ? darkMode
                  ? '#2a3447'
                  : '#e6f2ff'
                : isHovered
                  ? darkMode
                    ? '#1f2530'
                    : '#f5f8fc'
                  : panelColor
              const cellStyle = {
                border: `1px solid ${borderColor}`,
                padding: '10px 10px',
                textAlign: 'left' as const,
                fontSize: '13px',
                background: rowBg,
                color: textColor,
                cursor: 'pointer',
                transition: 'background-color 0.15s ease',
              }

              return (
                <tr
                  key={idx}
                  onClick={() => handleRowClick(actualIndex)}
                  onMouseEnter={() => setHoveredRow(actualIndex)}
                  onMouseLeave={() => setHoveredRow(null)}
                  style={{
                    cursor: 'pointer',
                  }}
                >
                  <td style={cellStyle}>{dentist.fullName}</td>
                  <td style={cellStyle}>{dentist.clinicName}</td>
                  <td style={cellStyle}>{dentist.address}</td>
                  <td style={cellStyle}>{dentist.phone}</td>
                  <td style={cellStyle}>{dentist.mobile}</td>
                  <td style={cellStyle}>{dentist.email}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Pagination Controls */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginTop: '12px',
            marginBottom: '16px',
            padding: '12px 16px',
            background: panel2Color,
            borderRadius: '8px',
            border: `1px solid ${borderColor}`,
          }}
        >
          <Box sx={{ fontSize: '13px', color: mutedColor, fontWeight: 500 }}>
            Showing {dentists.length === 0 ? 0 : startIndex + 1} to{' '}
            {Math.min(endIndex, dentists.length)} of {dentists.length} dentists
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Tooltip title="Previous page">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: `1px solid ${borderColor}`,
                  background: currentPage === 1 ? mutedColor : panelColor,
                  color: currentPage === 1 ? '#999' : textColor,
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  opacity: currentPage === 1 ? 0.5 : 1,
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage > 1) {
                    ;(e.currentTarget as HTMLButtonElement).style.background = panel2Color
                    ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#2f7dff'
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage > 1) {
                    ;(e.currentTarget as HTMLButtonElement).style.background = panelColor
                    ;(e.currentTarget as HTMLButtonElement).style.borderColor = borderColor
                  }
                }}
              >
                ← Prev
              </button>
            </Tooltip>

            <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Tooltip key={page} title={`Go to page ${page}`}>
                  <button
                    onClick={() => handlePageJump(page)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '6px',
                      border: `1px solid ${borderColor}`,
                      background: currentPage === page ? '#2f7dff' : panelColor,
                      color: currentPage === page ? '#fff' : textColor,
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: currentPage === page ? 700 : 500,
                      transition: 'all 0.15s ease',
                      minWidth: '32px',
                      textAlign: 'center',
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== page) {
                        ;(e.currentTarget as HTMLButtonElement).style.background = darkMode
                          ? '#252b37'
                          : '#f0f2f7'
                        ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#2f7dff'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== page) {
                        ;(e.currentTarget as HTMLButtonElement).style.background = panelColor
                        ;(e.currentTarget as HTMLButtonElement).style.borderColor = borderColor
                      }
                    }}
                  >
                    {page}
                  </button>
                </Tooltip>
              ))}
            </Box>

            <Tooltip title="Next page">
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: `1px solid ${borderColor}`,
                  background: currentPage === totalPages ? mutedColor : panelColor,
                  color: currentPage === totalPages ? '#999' : textColor,
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  opacity: currentPage === totalPages ? 0.5 : 1,
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage < totalPages) {
                    ;(e.currentTarget as HTMLButtonElement).style.background = panel2Color
                    ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#2f7dff'
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage < totalPages) {
                    ;(e.currentTarget as HTMLButtonElement).style.background = panelColor
                    ;(e.currentTarget as HTMLButtonElement).style.borderColor = borderColor
                  }
                }}
              >
                Next →
              </button>
            </Tooltip>
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <Tooltip title="Create a new dentist record">
            <button
              onClick={handleAddDentist}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                background: '#39d98a',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.background = '#2ec376'
                ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.background = '#39d98a'
                ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
              }}
            >
              ➕ Add...
            </button>
          </Tooltip>
          <Tooltip
            title={selectedRow === null ? 'Select a dentist to edit' : 'Edit selected dentist'}
          >
            <button
              onClick={handleEditDentist}
              disabled={selectedRow === null}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                background: selectedRow === null ? '#a0c4ff' : '#2f7dff',
                color: '#fff',
                cursor: selectedRow === null ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                opacity: selectedRow === null ? 0.6 : 1,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (selectedRow !== null) {
                  ;(e.currentTarget as HTMLButtonElement).style.background = '#2563d4'
                  ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
                }
              }}
              onMouseLeave={(e) => {
                if (selectedRow !== null) {
                  ;(e.currentTarget as HTMLButtonElement).style.background = '#2f7dff'
                  ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
                }
              }}
            >
              ✏️ Edit...
            </button>
          </Tooltip>
          <Tooltip
            title={selectedRow === null ? 'Select a dentist to delete' : 'Delete selected dentist'}
          >
            <button
              onClick={handleDeleteDentist}
              disabled={selectedRow === null}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                background: selectedRow === null ? '#d4a8a8' : '#ff4d4f',
                color: '#fff',
                cursor: selectedRow === null ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                opacity: selectedRow === null ? 0.6 : 1,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (selectedRow !== null) {
                  ;(e.currentTarget as HTMLButtonElement).style.background = '#ff2e2e'
                  ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
                }
              }}
              onMouseLeave={(e) => {
                if (selectedRow !== null) {
                  ;(e.currentTarget as HTMLButtonElement).style.background = '#ff4d4f'
                  ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
                }
              }}
            >
              🗑️ Delete
            </button>
          </Tooltip>
          <Tooltip title="Close and deselect row">
            <button
              onClick={() => {
                setSelectedRow(null)
                setSnackbar({ open: true, message: 'Closed', severity: 'success' })
              }}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                background: mutedColor,
                color: '#fff',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.opacity = '0.8'
                ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.opacity = '1'
                ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
              }}
            >
              ✕ Close
            </button>
          </Tooltip>
        </Box>
      </Box>

      <Box sx={{ marginTop: '16px', color: mutedColor, fontSize: '12px', textAlign: 'center' }}>
        © HJM Dental Laboratory · v1.0
      </Box>

      {/* Modal for Add/Edit Dentist */}
      {showModal && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={() => setShowModal(false)}
        >
          <Box
            sx={{
              backgroundColor: panelColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '14px',
              padding: '24px',
              maxWidth: '500px',
              width: '90%',
              boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.3)' : '0 20px 60px rgba(0,0,0,0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 600, color: textColor }}
            >
              {isEditMode ? `Edit Dentist - ${formData.fullName}` : 'Add New Dentist'}
            </h2>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '20px',
              }}
            >
              {[
                { label: 'Full Name', field: 'fullName' },
                { label: 'Clinic Name', field: 'clinicName' },
                { label: 'Address', field: 'address' },
                { label: 'Phone', field: 'phone' },
                { label: 'Mobile', field: 'mobile' },
                { label: 'Email', field: 'email' },
              ].map((item) => (
                <div key={item.field}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: mutedColor,
                      marginBottom: '4px',
                      fontWeight: 500,
                    }}
                  >
                    {item.label}
                  </label>
                  <input
                    type="text"
                    value={formData[item.field as keyof Dentist]}
                    onChange={(e) => handleFormChange(item.field as keyof Dentist, e.target.value)}
                    placeholder={`Enter ${item.label.toLowerCase()}`}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: panel2Color,
                      border: `1px solid ${borderColor}`,
                      borderRadius: '6px',
                      color: textColor,
                      fontFamily: 'inherit',
                      fontSize: '13px',
                      boxSizing: 'border-box',
                      outline: 'none',
                    }}
                  />
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: panel2Color,
                  color: textColor,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDentist}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#39d98a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                {isEditMode ? 'Update' : 'Add'}
              </button>
            </div>
          </Box>
        </Box>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity as 'success' | 'error'}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default DashboardOut
