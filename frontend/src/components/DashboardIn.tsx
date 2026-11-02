import React, { useState, useRef, useEffect } from 'react'
import { Box, Tooltip, Snackbar, Alert } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Typography } from '@mui/material'
import { clientService } from '../services'
import { Client } from '../types/api'

interface JobOrder {
  code: string
  patient: string
  dateIn: string
  timeIn: string
  unitsShade: string
  cases: string
  remarks: string
  note: string
  drNum: string
  status: 'New' | 'In Progress' | 'Ready' | 'Completed'
  contactNumber: string
  dueDate: string
  dueTime: string
  porcelain: boolean
  biteWax: boolean
  shadeGuide: boolean
  articulator: boolean
  fileName?: string
  previewUrl?: string
}

const DashboardIn: React.FC = () => {
  const { darkMode } = useTheme()
  const [jobOrders, setJobOrders] = useState<JobOrder[]>([
    {
      code: '',
      patient: '',
      dateIn: '',
      timeIn: '',
      unitsShade: '',
      cases: '',
      remarks: '',
      note: '',
      drNum: '',
      status: 'New',
      contactNumber: '',
      dueDate: '',
      dueTime: '',
      porcelain: false,
      biteWax: false,
      shadeGuide: false,
      articulator: false,
    },
  ])
  const [clients, setClients] = useState<Client[]>([])
  const [selectedDentistId, setSelectedDentistId] = useState<number | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const recordsPerPage = 5
  const [dragOver, setDragOver] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  })
  const fileInputRef = useRef<HTMLInputElement[]>([])

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await clientService.getAll()
        setClients(response.value || [])
        if (response.value && response.value.length > 0) {
          setSelectedDentistId(response.value[0].clientID)
        }
      } catch (error) {
        console.error('Failed to fetch clients:', error)
      }
    }
    fetchClients()
  }, [])

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'
  const tableHeaderBg = darkMode ? '#1d222b' : '#f1f4f9'
  const tableRowBg = darkMode ? '#171a21' : '#ffffff'
  const tableRowAltBg = darkMode ? '#0f1115' : '#f1f4f9'

  const handleInputChange = (index: number, field: keyof JobOrder, value: string | boolean) => {
    const updated = [...jobOrders]
    updated[index] = { ...updated[index], [field]: value }
    setJobOrders(updated)
  }

  const handleFileClick = (index: number) => {
    fileInputRef.current[index]?.click()
  }

  const handleFileChange = (index: number, file: File) => {
    const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    const updated = [...jobOrders]
    updated[index] = { ...updated[index], fileName: file.name, previewUrl }
    setJobOrders(updated)
  }

  const handleRemoveFile = (index: number, e: React.MouseEvent) => {
    e.stopPropagation()
    const updated = [...jobOrders]
    if (updated[index].previewUrl) {
      URL.revokeObjectURL(updated[index].previewUrl!)
    }
    updated[index] = { ...updated[index], fileName: undefined, previewUrl: undefined }
    if (fileInputRef.current[index]) {
      fileInputRef.current[index]!.value = ''
    }
    setJobOrders(updated)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleDrop = (index: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(index, e.dataTransfer.files[0])
    }
  }

  const addRecord = () => {
    setJobOrders([
      ...jobOrders,
      {
        code: '',
        patient: '',
        dateIn: '',
        timeIn: '',
        unitsShade: '',
        cases: '',
        remarks: '',
        note: '',
        drNum: '',
        status: 'New',
        contactNumber: '',
        dueDate: '',
        dueTime: '',
        porcelain: false,
        biteWax: false,
        shadeGuide: false,
        articulator: false,
      },
    ])
  }

  const removeRecord = (index: number) => {
    setJobOrders(jobOrders.filter((_, i) => i !== index))
  }

  const isFormValid = (order: JobOrder): boolean => {
    return !!(
      order.code.trim() &&
      order.patient.trim() &&
      order.dateIn &&
      order.timeIn &&
      order.contactNumber.trim()
    )
  }

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'New':
        return '#2f7dff'
      case 'In Progress':
        return '#ff9c6e'
      case 'Ready':
        return '#39d98a'
      case 'Completed':
        return '#a8b0bd'
      default:
        return '#2f7dff'
    }
  }

  const handleSaveRecord = async () => {
    const currentRecord = jobOrders[jobOrders.length - 1]
    if (!isFormValid(currentRecord)) {
      setSnackbar({
        open: true,
        message: 'Please fill in all required fields (Code, Patient, Contact #, Date-In, Time-In)',
        severity: 'error',
      })
      return
    }
    setIsLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      setSnackbar({ open: true, message: 'Record saved successfully!', severity: 'success' })
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to save record', severity: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false })
  }

  const getSelectedDentist = (): Client | undefined => {
    return clients.find((client) => client.clientID === selectedDentistId)
  }

  const selectedDentist = getSelectedDentist()
  const filteredOrders = selectedDentistId
    ? jobOrders.filter(
        (order) =>
          order.contactNumber === selectedDentist?.contactInfo ||
          order.drNum === selectedDentist?.clientName,
      )
    : jobOrders

  const totalPages = Math.ceil(filteredOrders.length / recordsPerPage)
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage,
  )

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      <DashboardHeader
        title="In-Cases Job Orders"
        subtitle="Intake and manage dental laboratory case orders"
        stats={[
          { label: 'In-Cases Count', value: filteredOrders.length },
          { label: 'Dentists / Clients', value: clients.length },
        ]}
      />

      {/* Dentist Filter Bar */}
      <Box
        sx={{
          bgcolor: panel2Color,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          marginBottom: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ fontSize: '13px', fontWeight: 600, color: mutedColor, whiteSpace: 'nowrap' }}>
          Dentist:
        </div>
        <select
          value={selectedDentistId || ''}
          onChange={(e) => {
            const id = parseInt(e.target.value)
            setSelectedDentistId(id)
            setCurrentPage(1)
          }}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: `1px solid ${borderColor}`,
            backgroundColor: panelColor,
            color: textColor,
            fontSize: '13px',
            fontWeight: 500,
            outline: 'none',
            cursor: 'pointer',
            appearance: 'none',
            WebkitAppearance: 'none',
            MozAppearance: 'none',
            paddingRight: '24px',
            backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23${darkMode ? 'e7ecf3' : '101319'}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 8px center',
            backgroundSize: '16px',
            minWidth: '160px',
          }}
        >
          <option value="">-- All Dentists (View All Cases) --</option>
          {clients.map((client) => (
            <option key={client.clientID} value={client.clientID}>
              {client.clientName}
            </option>
          ))}
        </select>
        {selectedDentist && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginLeft: 'auto',
              padding: '8px 14px',
              borderRadius: '8px',
              backgroundColor: darkMode ? '#0f1115' : '#f9fafb',
              border: `1px solid ${borderColor}`,
            }}
          >
            <span style={{ fontSize: '12px', color: mutedColor, fontWeight: 500 }}>Contact:</span>
            <span
              style={{
                fontSize: '13px',
                color: textColor,
                fontWeight: 700,
                letterSpacing: '0.3px',
              }}
            >
              {selectedDentist.contactInfo || 'N/A'}
            </span>
          </Box>
        )}
      </Box>

      {/* Job Order Section */}
      <Box sx={{ marginTop: '16px' }}>
        {/* Top Navigation Bar - Elderly Friendly */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '20px',
            flexWrap: 'wrap',
            backgroundColor: darkMode ? '#1d222b' : '#f1f4f9',
            padding: '12px 16px',
            borderRadius: '8px',
            border: `1px solid ${borderColor}`,
          }}
        >
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            style={{
              padding: '10px 16px',
              borderRadius: '6px',
              border: `2px solid ${borderColor}`,
              background: currentPage === 1 ? panel2Color : '#2f7dff',
              color: currentPage === 1 ? mutedColor : '#fff',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              fontWeight: 700,
              opacity: currentPage === 1 ? 0.5 : 1,
            }}
          >
            ← Previous
          </button>
          <div
            style={{
              fontSize: '15px',
              color: textColor,
              fontWeight: 700,
              minWidth: '180px',
              textAlign: 'center',
            }}
          >
            Record {Math.min((currentPage - 1) * recordsPerPage + 1, filteredOrders.length)} of{' '}
            {filteredOrders.length}
          </div>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            style={{
              padding: '10px 16px',
              borderRadius: '6px',
              border: `2px solid ${borderColor}`,
              background: currentPage === totalPages ? panel2Color : '#2f7dff',
              color: currentPage === totalPages ? mutedColor : '#fff',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              fontWeight: 700,
              opacity: currentPage === totalPages ? 0.5 : 1,
            }}
          >
            Next →
          </button>
        </Box>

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
            Job-Order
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
              background: panel2Color,
              color: textColor,
              outline: 'none',
              fontFamily: 'inherit',
              fontSize: '14px',
            }}
          />
          <Box sx={{ display: 'flex', gap: '8px' }}>
            <Tooltip
              title={
                isFormValid(jobOrders[jobOrders.length - 1])
                  ? 'Save this record'
                  : 'Fill in Code, Patient, Contact #, Date-In, and Time-In first'
              }
            >
              <button
                onClick={handleSaveRecord}
                disabled={isLoading || !isFormValid(jobOrders[jobOrders.length - 1])}
                style={{
                  padding: '12px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background:
                    isLoading || !isFormValid(jobOrders[jobOrders.length - 1])
                      ? '#a8d4b8'
                      : '#39d98a',
                  color: '#fff',
                  cursor:
                    isLoading || !isFormValid(jobOrders[jobOrders.length - 1])
                      ? 'not-allowed'
                      : 'pointer',
                  fontSize: '14px',
                  fontWeight: 700,
                  opacity: isLoading || !isFormValid(jobOrders[jobOrders.length - 1]) ? 0.6 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                {isLoading ? 'Saving...' : '✓ Save'}
              </button>
            </Tooltip>
            <Tooltip
              title={
                jobOrders.length <= 1
                  ? 'At least one record must exist'
                  : 'Remove the current record'
              }
            >
              <button
                disabled={jobOrders.length <= 1}
                style={{
                  padding: '12px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: jobOrders.length <= 1 ? '#d4a8a8' : '#ff4d4f',
                  color: '#fff',
                  cursor: jobOrders.length <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: 700,
                  opacity: jobOrders.length <= 1 ? 0.6 : 1,
                }}
                onClick={() => removeRecord(jobOrders.length - 1)}
              >
                ✕ Remove
              </button>
            </Tooltip>
            <Tooltip title="Add a new empty record to fill in">
              <button
                onClick={addRecord}
                style={{
                  padding: '12px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#2f7dff',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 700,
                }}
              >
                + Add New
              </button>
            </Tooltip>
          </Box>
        </Box>

        {/* Job Order Cards */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredOrders.length === 0 ? (
            <Box
              sx={{
                bgcolor: panel2Color,
                border: `2px dashed ${borderColor}`,
                borderRadius: '12px',
                padding: '40px 20px',
                textAlign: 'center',
              }}
            >
              <div
                style={{ fontSize: '16px', fontWeight: 600, color: textColor, marginBottom: '8px' }}
              >
                No cases found
              </div>
              <div style={{ fontSize: '14px', color: mutedColor }}>
                {selectedDentist
                  ? `No cases for ${selectedDentist.clientName}`
                  : 'Select a dentist to view their cases'}
              </div>
            </Box>
          ) : (
            paginatedOrders.map((order, displayIdx) => {
              const actualIdx = (currentPage - 1) * recordsPerPage + displayIdx
              return (
                <Box
                  key={actualIdx}
                  sx={{
                    bgcolor: panel2Color,
                    border: `2px solid ${borderColor}`,
                    borderRadius: '12px',
                    padding: '20px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 180px',
                    gap: '20px',
                    alignItems: 'flex-start',
                  }}
                >
                  {/* Main Form Area - Elderly Friendly */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* Row 1: Code, Patient, Status */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                      {[
                        { label: 'Code', field: 'code', required: true },
                        { label: 'Patient Name', field: 'patient', required: true },
                        {
                          label: 'Status',
                          field: 'status',
                          type: 'select',
                          options: ['New', 'In Progress', 'Ready', 'Completed'],
                        },
                      ].map((item) => (
                        <Box
                          key={item.field}
                          sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}
                        >
                          <label style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>
                            {item.label}
                            {item.required && (
                              <span style={{ color: '#ff4d4f', marginLeft: '4px' }}>*</span>
                            )}
                          </label>
                          {item.type === 'select' ? (
                            <select
                              value={order[item.field as keyof JobOrder] as string}
                              onChange={(e) =>
                                handleInputChange(
                                  actualIdx,
                                  item.field as keyof JobOrder,
                                  e.target.value,
                                )
                              }
                              style={{
                                padding: '10px 12px',
                                borderRadius: '6px',
                                border: `2px solid ${borderColor}`,
                                backgroundColor:
                                  item.field === 'status'
                                    ? getStatusColor(order[item.field as keyof JobOrder] as string)
                                    : panelColor,
                                color: item.field === 'status' ? '#ffffff' : textColor,
                                fontSize: '14px',
                                fontWeight: item.field === 'status' ? 600 : 400,
                                outline: 'none',
                                fontFamily: 'inherit',
                                cursor: 'pointer',
                                appearance: 'none',
                                WebkitAppearance: 'none',
                                MozAppearance: 'none',
                                paddingRight: '28px',
                                backgroundImage:
                                  item.field === 'status'
                                    ? `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`
                                    : 'none',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'right 8px center',
                                backgroundSize: '18px',
                              }}
                            >
                              {(item.options || []).map((opt) => (
                                <option
                                  key={opt}
                                  value={opt}
                                  style={{ background: panelColor, color: textColor }}
                                >
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={item.type || 'text'}
                              value={order[item.field as keyof JobOrder] as string}
                              onChange={(e) =>
                                handleInputChange(
                                  actualIdx,
                                  item.field as keyof JobOrder,
                                  e.target.value,
                                )
                              }
                              style={{
                                padding: '10px 12px',
                                borderRadius: '6px',
                                border: `2px solid ${borderColor}`,
                                background: panelColor,
                                color: textColor,
                                fontSize: '14px',
                                outline: 'none',
                                fontFamily: 'inherit',
                              }}
                            />
                          )}
                        </Box>
                      ))}
                    </Box>

                    {/* Row 2: Case Type */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: '14px' }}>
                      {[{ label: 'Case Type', field: 'cases', required: false, type: 'text' }].map(
                        (item) => (
                          <Box
                            key={item.field}
                            sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}
                          >
                            <label style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>
                              {item.label}
                              {item.required && (
                                <span style={{ color: '#ff4d4f', marginLeft: '4px' }}>*</span>
                              )}
                            </label>
                            <input
                              type={item.type || 'text'}
                              value={order[item.field as keyof JobOrder] as string}
                              onChange={(e) =>
                                handleInputChange(
                                  actualIdx,
                                  item.field as keyof JobOrder,
                                  e.target.value,
                                )
                              }
                              style={{
                                padding: '10px 12px',
                                borderRadius: '6px',
                                border: `2px solid ${borderColor}`,
                                background: panelColor,
                                color: textColor,
                                fontSize: '14px',
                                outline: 'none',
                                fontFamily: 'inherit',
                              }}
                            />
                          </Box>
                        ),
                      )}
                    </Box>

                    {/* Row 3: Dates */}
                    <Box
                      sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '14px' }}
                    >
                      {[
                        { label: 'Date In', field: 'dateIn', type: 'date', required: true },
                        { label: 'Time In', field: 'timeIn', type: 'time', required: true },
                        { label: 'Due Date', field: 'dueDate', type: 'date' },
                        { label: 'Due Time', field: 'dueTime', type: 'time' },
                      ].map((item) => (
                        <Box
                          key={item.field}
                          sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}
                        >
                          <label style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
                            {item.label}
                            {item.required && (
                              <span style={{ color: '#ff4d4f', marginLeft: '4px' }}>*</span>
                            )}
                          </label>
                          <input
                            type={item.type}
                            value={order[item.field as keyof JobOrder] as string}
                            onChange={(e) =>
                              handleInputChange(
                                actualIdx,
                                item.field as keyof JobOrder,
                                e.target.value,
                              )
                            }
                            style={{
                              padding: '10px 12px',
                              borderRadius: '6px',
                              border: `2px solid ${borderColor}`,
                              background: panelColor,
                              color: textColor,
                              fontSize: '14px',
                              outline: 'none',
                              fontFamily: 'inherit',
                            }}
                          />
                        </Box>
                      ))}
                    </Box>

                    {/* Description */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>
                        Description / Remarks
                      </label>
                      <textarea
                        value={order.remarks}
                        onChange={(e) => handleInputChange(actualIdx, 'remarks', e.target.value)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '6px',
                          border: `2px solid ${borderColor}`,
                          background: panelColor,
                          color: textColor,
                          fontSize: '14px',
                          outline: 'none',
                          fontFamily: 'inherit',
                          width: '100%',
                          minHeight: '70px',
                          resize: 'vertical',
                        }}
                        placeholder="Enter case description and remarks..."
                      />
                    </Box>

                    {/* Additional Notes */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>
                        Additional Notes
                      </label>
                      <textarea
                        value={order.note}
                        onChange={(e) => handleInputChange(actualIdx, 'note', e.target.value)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '6px',
                          border: `2px solid ${borderColor}`,
                          background: panelColor,
                          color: textColor,
                          fontSize: '14px',
                          outline: 'none',
                          fontFamily: 'inherit',
                          width: '100%',
                          minHeight: '60px',
                          resize: 'vertical',
                        }}
                        placeholder="Additional notes and special instructions..."
                      />
                    </Box>

                    {/* Checkboxes - Material Options */}
                    <Box
                      sx={{
                        display: 'flex',
                        gap: '20px',
                        padding: '14px',
                        backgroundColor: darkMode ? '#0f1115' : '#f9fafb',
                        borderRadius: '6px',
                        flexWrap: 'wrap',
                      }}
                    >
                      {[
                        { label: 'Porcelain', field: 'porcelain' },
                        { label: 'Bite Wax', field: 'biteWax' },
                        { label: 'Shade Guide', field: 'shadeGuide' },
                        { label: 'Articulator', field: 'articulator' },
                      ].map((item) => (
                        <Box
                          key={item.field}
                          sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                          <input
                            type="checkbox"
                            id={`check-${actualIdx}-${item.field}`}
                            checked={order[item.field as keyof JobOrder] === true}
                            onChange={(e) =>
                              handleInputChange(
                                actualIdx,
                                item.field as keyof JobOrder,
                                e.target.checked,
                              )
                            }
                            style={{
                              cursor: 'pointer',
                              width: '22px',
                              height: '22px',
                              accentColor: '#2f7dff',
                              flexShrink: 0,
                            }}
                          />
                          <label
                            htmlFor={`check-${actualIdx}-${item.field}`}
                            style={{
                              fontSize: '14px',
                              fontWeight: 600,
                              color: textColor,
                              cursor: 'pointer',
                            }}
                          >
                            {item.label}
                          </label>
                        </Box>
                      ))}
                    </Box>
                  </Box>

                  {/* Right Column - File Upload Area and EncodedBy */}
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'stretch',
                      justifyContent: 'flex-start',
                      gap: '14px',
                    }}
                  >
                    {/* Attachment Upload */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
                        Attachment
                      </label>
                      <Box
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(actualIdx, e)}
                        onClick={() => handleFileClick(actualIdx)}
                        sx={{
                          border: `3px dashed #2f7dff`,
                          background: panelColor,
                          borderRadius: '8px',
                          padding: '16px 12px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          transition: 'border-color 0.2s, background 0.2s',
                          position: 'relative',
                          width: '100%',
                          bgcolor: dragOver ? panel2Color : panelColor,
                          borderColor: dragOver ? '#39d98a' : '#2f7dff',
                          minHeight: '120px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <button
                          type="button"
                          style={{
                            display: 'inline-block',
                            background: '#2f7dff',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            fontSize: '24px',
                            lineHeight: '40px',
                            textAlign: 'center',
                            cursor: 'pointer',
                            marginBottom: '8px',
                            padding: 0,
                            fontWeight: 'bold',
                          }}
                        >
                          +
                        </button>
                        <div
                          style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: dragOver ? '#39d98a' : mutedColor,
                            marginBottom: '4px',
                          }}
                        >
                          Drop here or click
                        </div>
                        <input
                          ref={(el) => {
                            if (el) fileInputRef.current[actualIdx] = el
                          }}
                          type="file"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFileChange(actualIdx, e.target.files[0])
                            }
                          }}
                        />
                        {order.previewUrl ? (
                          <Box sx={{ marginTop: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                            <img
                              src={order.previewUrl}
                              alt="Attachment Preview"
                              style={{
                                maxWidth: '120px',
                                maxHeight: '90px',
                                borderRadius: '6px',
                                objectFit: 'cover',
                                border: '1px solid #3b82f6',
                              }}
                            />
                            <div style={{ fontSize: '11px', color: '#39d98a', fontWeight: 600, wordBreak: 'break-all' }}>
                              ✓ {order.fileName}
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleRemoveFile(actualIdx, e)}
                              style={{
                                background: '#ef4444',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '2px 8px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                marginTop: '2px',
                              }}
                            >
                              Remove Image
                            </button>
                          </Box>
                        ) : order.fileName ? (
                          <Box sx={{ marginTop: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                            <div style={{ fontSize: '11px', color: '#39d98a', fontWeight: 600 }}>
                              ✓ {order.fileName}
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleRemoveFile(actualIdx, e)}
                              style={{
                                background: '#ef4444',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '2px 8px',
                                fontSize: '11px',
                                cursor: 'pointer',
                              }}
                            >
                              Remove Attachment
                            </button>
                          </Box>
                        ) : null}
                      </Box>
                    </Box>

                    {/* Encoded By */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
                        Encoded By
                      </label>
                      <input
                        type="text"
                        placeholder="Staff name"
                        style={{
                          padding: '10px 12px',
                          borderRadius: '6px',
                          border: `2px solid ${borderColor}`,
                          background: panelColor,
                          color: textColor,
                          fontSize: '14px',
                          outline: 'none',
                          fontFamily: 'inherit',
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
              )
            })
          )}
        </Box>

        {/* Pagination Controls */}
        {totalPages > 1 && filteredOrders.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '14px',
              marginTop: '28px',
              padding: '14px',
              backgroundColor: darkMode ? '#1d222b' : '#f1f4f9',
              borderRadius: '8px',
              border: `1px solid ${borderColor}`,
            }}
          >
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              style={{
                padding: '10px 18px',
                borderRadius: '6px',
                border: `2px solid ${borderColor}`,
                background: currentPage === 1 ? panel2Color : '#2f7dff',
                color: currentPage === 1 ? mutedColor : '#fff',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: 700,
                opacity: currentPage === 1 ? 0.5 : 1,
              }}
            >
              ← Previous Page
            </button>
            <div
              style={{
                fontSize: '15px',
                color: textColor,
                fontWeight: 700,
                minWidth: '140px',
                textAlign: 'center',
              }}
            >
              Page {currentPage} of {totalPages}
            </div>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              style={{
                padding: '10px 18px',
                borderRadius: '6px',
                border: `2px solid ${borderColor}`,
                background: currentPage === totalPages ? panel2Color : '#2f7dff',
                color: currentPage === totalPages ? mutedColor : '#fff',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: 700,
                opacity: currentPage === totalPages ? 0.5 : 1,
              }}
            >
              Next Page →
            </button>
          </Box>
        )}
      </Box>

      <Box sx={{ marginTop: '16px', color: mutedColor, fontSize: '12px', textAlign: 'center' }}>
        © HJM Dental Laboratory · v1.0
      </Box>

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

export default DashboardIn
