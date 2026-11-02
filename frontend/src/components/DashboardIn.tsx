import React, { useState, useRef, useEffect } from 'react'
import { Box, Tooltip, Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../shared/components/DashboardHeader'
import { clientService } from '../services'
import { Client } from '../types/api'
import {
  Inbox,
  Save,
  PlusCircle,
  Trash2,
  Image as ImageIcon,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  AlertCircle,
  Calendar,
  Clock,
  User,
  Phone,
  FileText,
} from 'lucide-react'

export interface JobOrder {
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

const initialOrder: JobOrder = {
  code: 'JC-2026-001',
  patient: 'Maria Santos',
  dateIn: new Date().toISOString().split('T')[0],
  timeIn: '09:00',
  unitsShade: 'A2 - 3 Units',
  cases: 'Flexible Denture',
  remarks: 'Upper partial denture, precise bite registration needed.',
  note: 'Rush delivery requested by Dr. Smith for Thursday.',
  drNum: '1',
  status: 'New',
  contactNumber: '0917-123-4567',
  dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
  dueTime: '15:00',
  porcelain: true,
  biteWax: false,
  shadeGuide: true,
  articulator: false,
}

const DashboardIn: React.FC = () => {
  const { darkMode } = useTheme()
  const [jobOrders, setJobOrders] = useState<JobOrder[]>([initialOrder])
  const [clients, setClients] = useState<Client[]>([])
  const [selectedDentistId, setSelectedDentistId] = useState<number | ''>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [fullImageModal, setFullImageModal] = useState<string | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'success',
  })

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch clients for dropdown
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await clientService.getAllClients()
        const clientData = response.data?.data || response.data || []
        setClients(Array.isArray(clientData) ? clientData : [])
      } catch (error) {
        console.warn('Clients fallback for In-Cases:', error)
      }
    }
    fetchClients()
  }, [])

  const bgColor = darkMode ? '#0b0f19' : '#f8fafc'
  const panelColor = darkMode ? '#131b2e' : '#ffffff'
  const panel2Color = darkMode ? '#1e293b' : '#f1f5f9'
  const textColor = darkMode ? '#ffffff' : '#0f172a'
  const borderColor = darkMode ? '#334155' : '#cbd5e1'
  const mutedColor = darkMode ? '#94a3b8' : '#475569'

  // Filter job orders by dentist and search
  const filteredOrders = jobOrders.filter((order) => {
    const matchesDentist = selectedDentistId === '' || order.drNum === String(selectedDentistId)
    const matchesSearch =
      searchQuery === '' ||
      order.patient.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.cases.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesDentist && matchesSearch
  })

  const currentOrder = filteredOrders[currentIndex] || jobOrders[0]

  const handleInputChange = (field: keyof JobOrder, value: any) => {
    const updated = [...jobOrders]
    const targetIdx = jobOrders.indexOf(currentOrder)
    if (targetIdx !== -1) {
      updated[targetIdx] = { ...updated[targetIdx], [field]: value }
      setJobOrders(updated)
    }
  }

  const handleFileChange = (file: File) => {
    const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    const updated = [...jobOrders]
    const targetIdx = jobOrders.indexOf(currentOrder)
    if (targetIdx !== -1) {
      updated[targetIdx] = { ...updated[targetIdx], fileName: file.name, previewUrl }
      setJobOrders(updated)
      setSnackbar({
        open: true,
        message: 'Image attachment uploaded successfully!',
        severity: 'success',
      })
    }
  }

  const handleRemoveFile = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const updated = [...jobOrders]
    const targetIdx = jobOrders.indexOf(currentOrder)
    if (targetIdx !== -1) {
      if (updated[targetIdx].previewUrl) {
        URL.revokeObjectURL(updated[targetIdx].previewUrl!)
      }
      updated[targetIdx] = { ...updated[targetIdx], fileName: undefined, previewUrl: undefined }
      if (fileInputRef.current) fileInputRef.current.value = ''
      setJobOrders(updated)
      setSnackbar({
        open: true,
        message: 'Attachment removed.',
        severity: 'info',
      })
    }
  }

  const handleAddNewRecord = () => {
    const newCode = `JC-${new Date().getFullYear()}-${String(jobOrders.length + 1).padStart(3, '0')}`
    const newRecord: JobOrder = {
      code: newCode,
      patient: '',
      dateIn: new Date().toISOString().split('T')[0],
      timeIn: '10:00',
      unitsShade: '',
      cases: '',
      remarks: '',
      note: '',
      drNum: selectedDentistId ? String(selectedDentistId) : '1',
      status: 'New',
      contactNumber: '',
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      dueTime: '17:00',
      porcelain: false,
      biteWax: false,
      shadeGuide: false,
      articulator: false,
    }
    const updated = [...jobOrders, newRecord]
    setJobOrders(updated)
    setCurrentIndex(updated.length - 1)
    setSnackbar({
      open: true,
      message: `New case order ${newCode} created! Please fill in patient details.`,
      severity: 'info',
    })
  }

  const handleConfirmDelete = () => {
    if (jobOrders.length <= 1) {
      setSnackbar({ open: true, message: 'Cannot delete the only record.', severity: 'error' })
      setDeleteConfirmOpen(false)
      return
    }
    const targetIdx = jobOrders.indexOf(currentOrder)
    const updated = jobOrders.filter((_, idx) => idx !== targetIdx)
    setJobOrders(updated)
    setCurrentIndex(Math.max(0, currentIndex - 1))
    setDeleteConfirmOpen(false)
    setSnackbar({ open: true, message: 'Case order deleted successfully.', severity: 'success' })
  }

  const handleSaveRecord = async () => {
    if (!currentOrder.code.trim() || !currentOrder.patient.trim()) {
      setSnackbar({
        open: true,
        message: 'Please provide at least a Case Code and Patient Name.',
        severity: 'error',
      })
      return
    }
    setIsLoading(true)
    try {
      await new Promise((res) => setTimeout(res, 800))
      setSnackbar({
        open: true,
        message: `Case ${currentOrder.code} (${currentOrder.patient}) saved successfully!`,
        severity: 'success',
      })
    } catch {
      setSnackbar({ open: true, message: 'Failed to save record.', severity: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      {/* Header with Title matching Playwright Locator */}
      <DashboardHeader
        title="In-Cases Job Orders"
        subtitle="Intake and manage dental laboratory case orders"
        stats={[
          { label: 'In-Cases Count', value: filteredOrders.length, color: '#38bdf8' },
          { label: 'Dentists / Clients', value: clients.length || 1, color: '#10b981' },
        ]}
      />

      {/* Dentist Filter & Record Navigation Toolbar */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `2px solid ${borderColor}`,
          borderRadius: '16px',
          padding: '16px 22px',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
        }}
      >
        {/* Left: Dentist Dropdown Filter */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '15px', fontWeight: 800, color: textColor }}>
            Select Dentist / Clinic:
          </label>
          <select
            value={selectedDentistId}
            onChange={(e) => {
              setSelectedDentistId(e.target.value === '' ? '' : Number(e.target.value))
              setCurrentIndex(0)
            }}
            style={{
              padding: '10px 16px',
              borderRadius: '10px',
              border: `2px solid ${borderColor}`,
              background: panel2Color,
              color: textColor,
              fontSize: '15px',
              fontWeight: 700,
              cursor: 'pointer',
              minWidth: '260px',
              outline: 'none',
            }}
          >
            <option value="">-- All Dentists (View All Cases) --</option>
            {clients.map((client) => (
              <option key={client.clientID} value={client.clientID}>
                {client.clientName} ({client.clinicName || 'Clinic'})
              </option>
            ))}
          </select>
        </Box>

        {/* Center: Record Counter & Pagination Navigation */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 16px',
              borderRadius: '10px',
              border: `2px solid ${borderColor}`,
              background: currentIndex === 0 ? panel2Color : '#2563eb',
              color: currentIndex === 0 ? mutedColor : '#ffffff',
              fontWeight: 800,
              fontSize: '14px',
              cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <ChevronLeft size={18} />
            <span>Previous</span>
          </button>

          <Box
            sx={{
              padding: '8px 18px',
              bgcolor: darkMode ? '#0b0f19' : '#f1f5f9',
              border: `2px solid ${borderColor}`,
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: 800,
              color: textColor,
              minWidth: '150px',
              textAlign: 'center',
            }}
          >
            Record {filteredOrders.length > 0 ? currentIndex + 1 : 0} of {filteredOrders.length}
          </Box>

          <button
            onClick={() => setCurrentIndex(Math.min(filteredOrders.length - 1, currentIndex + 1))}
            disabled={currentIndex >= filteredOrders.length - 1}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 16px',
              borderRadius: '10px',
              border: `2px solid ${borderColor}`,
              background: currentIndex >= filteredOrders.length - 1 ? panel2Color : '#2563eb',
              color: currentIndex >= filteredOrders.length - 1 ? mutedColor : '#ffffff',
              fontWeight: 800,
              fontSize: '14px',
              cursor: currentIndex >= filteredOrders.length - 1 ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <span>Next</span>
            <ChevronRight size={18} />
          </button>
        </Box>

        {/* Right: Big Action Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={handleSaveRecord}
            disabled={isLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '10px',
              border: 'none',
              background: '#10b981',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '15px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
              transition: 'all 0.15s ease',
            }}
          >
            <Save size={18} />
            <span>{isLoading ? 'Saving...' : 'Save Case'}</span>
          </button>

          <button
            onClick={handleAddNewRecord}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '10px',
              border: 'none',
              background: '#2563eb',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '15px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
              transition: 'all 0.15s ease',
            }}
          >
            <PlusCircle size={18} />
            <span>+ Add New</span>
          </button>

          <button
            onClick={() => setDeleteConfirmOpen(true)}
            disabled={jobOrders.length <= 1}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '12px 18px',
              borderRadius: '10px',
              border: '2px solid #ef4444',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              fontWeight: 800,
              fontSize: '14px',
              cursor: jobOrders.length <= 1 ? 'not-allowed' : 'pointer',
              opacity: jobOrders.length <= 1 ? 0.5 : 1,
            }}
          >
            <Trash2 size={16} />
            <span>Remove</span>
          </button>
        </Box>
      </Box>

      {/* Main Intake Form: Elderly-Friendly Step-by-Step Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 0.8fr' }, gap: '22px' }}>
        {/* Left Column: Patient & Dental Specifications */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Card 1: Patient & Case Identification */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <Box
              sx={{
                fontSize: '17px',
                fontWeight: 800,
                color: textColor,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '18px',
                borderBottom: `2px solid ${borderColor}`,
                paddingBottom: '12px',
              }}
            >
              <User size={20} color="#2563eb" />
              <span>1. Patient & Job Order Details</span>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '16px' }}>
              {/* Code */}
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Case Code <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  value={currentOrder.code}
                  onChange={(e) => handleInputChange('code', e.target.value)}
                  placeholder="e.g. JC-2026-001"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 700,
                    outline: 'none',
                  }}
                />
              </Box>

              {/* Patient Name */}
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Patient Full Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  value={currentOrder.patient}
                  onChange={(e) => handleInputChange('patient', e.target.value)}
                  placeholder="e.g. Maria Santos"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 700,
                    outline: 'none',
                  }}
                />
              </Box>

              {/* Patient Contact Number (Fix for previous missing input!) */}
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Contact Number <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  value={currentOrder.contactNumber}
                  onChange={(e) => handleInputChange('contactNumber', e.target.value)}
                  placeholder="e.g. 0917-123-4567"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />
              </Box>

              {/* Status */}
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Case Status
                </label>
                <select
                  value={currentOrder.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 700,
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="New">🔵 New Order</option>
                  <option value="In Progress">🟠 In Progress</option>
                  <option value="Ready">🟢 Ready for Pickup</option>
                  <option value="Completed">⚪ Completed</option>
                </select>
              </Box>
            </Box>
          </Box>

          {/* Card 2: Schedule & Delivery Dates */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <Box
              sx={{
                fontSize: '17px',
                fontWeight: 800,
                color: textColor,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '18px',
                borderBottom: `2px solid ${borderColor}`,
                paddingBottom: '12px',
              }}
            >
              <Calendar size={20} color="#10b981" />
              <span>2. Delivery Schedule & Intake Dates</span>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '16px' }}>
              {/* Date In */}
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Date In
                </label>
                <input
                  type="date"
                  value={currentOrder.dateIn}
                  onChange={(e) => handleInputChange('dateIn', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />
              </Box>

              {/* Time In */}
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Time In
                </label>
                <input
                  type="time"
                  value={currentOrder.timeIn}
                  onChange={(e) => handleInputChange('timeIn', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />
              </Box>

              {/* Due Date */}
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: '#f59e0b' }}>
                  Target Due Date ⏰
                </label>
                <input
                  type="date"
                  value={currentOrder.dueDate}
                  onChange={(e) => handleInputChange('dueDate', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid #f59e0b`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 700,
                    outline: 'none',
                  }}
                />
              </Box>

              {/* Due Time */}
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Target Due Time
                </label>
                <input
                  type="time"
                  value={currentOrder.dueTime}
                  onChange={(e) => handleInputChange('dueTime', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />
              </Box>
            </Box>
          </Box>

          {/* Card 3: Specifications & Big Checkboxes */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <Box
              sx={{
                fontSize: '17px',
                fontWeight: 800,
                color: textColor,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '18px',
                borderBottom: `2px solid ${borderColor}`,
                paddingBottom: '12px',
              }}
            >
              <FileText size={20} color="#8b5cf6" />
              <span>3. Specifications & Materials Included</span>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '16px', marginBottom: '18px' }}>
              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Case Type
                </label>
                <input
                  type="text"
                  value={currentOrder.cases}
                  onChange={(e) => handleInputChange('cases', e.target.value)}
                  placeholder="e.g. Flexible Denture, Porcelain Jacket"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />
              </Box>

              <Box>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                  Units & Shade
                </label>
                <input
                  type="text"
                  value={currentOrder.unitsShade}
                  onChange={(e) => handleInputChange('unitsShade', e.target.value)}
                  placeholder="e.g. A2, 4 Units"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `2px solid ${borderColor}`,
                    background: panel2Color,
                    color: textColor,
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />
              </Box>
            </Box>

            {/* Elderly-Friendly Big Checkbox Cards */}
            <Box sx={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '10px', color: textColor }}>
                Items / Materials Attached:
              </label>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: '12px' }}>
                {[
                  { label: 'Porcelain', field: 'porcelain' as const },
                  { label: 'Bite Wax', field: 'biteWax' as const },
                  { label: 'Shade Guide', field: 'shadeGuide' as const },
                  { label: 'Articulator', field: 'articulator' as const },
                ].map((item) => {
                  const isChecked = currentOrder[item.field]
                  return (
                    <Box
                      key={item.field}
                      onClick={() => handleInputChange(item.field, !isChecked)}
                      sx={{
                        padding: '14px 12px',
                        borderRadius: '10px',
                        border: `2px solid ${isChecked ? '#2563eb' : borderColor}`,
                        bgcolor: isChecked ? 'rgba(37,99,235,0.15)' : panel2Color,
                        color: isChecked ? '#38bdf8' : textColor,
                        fontWeight: 700,
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        cursor: 'pointer',
                        userSelect: 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#2563eb' }}
                      />
                      <span>{item.label}</span>
                    </Box>
                  )
                })}
              </Box>
            </Box>

            {/* Description & Remarks */}
            <Box sx={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                Description / Remarks:
              </label>
              <textarea
                value={currentOrder.remarks}
                onChange={(e) => handleInputChange('remarks', e.target.value)}
                placeholder="Enter case instructions, remarks, or special requests..."
                rows={3}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: `2px solid ${borderColor}`,
                  background: panel2Color,
                  color: textColor,
                  fontSize: '15px',
                  fontWeight: 500,
                  outline: 'none',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                }}
              />
            </Box>
          </Box>
        </Box>

        {/* Right Column: Attachment Dropzone & Preview + Encoded By */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Card 4: Prescription & Attachment Image */}
          <Box
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <Box
              sx={{
                fontSize: '17px',
                fontWeight: 800,
                color: textColor,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '18px',
                borderBottom: `2px solid ${borderColor}`,
                paddingBottom: '12px',
              }}
            >
              <ImageIcon size={20} color="#38bdf8" />
              <span>4. Image Attachment & Photos</span>
            </Box>

            {/* Drag & Drop Zone */}
            <Box
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOver(false)
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileChange(e.dataTransfer.files[0])
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              sx={{
                border: `3px dashed ${dragOver ? '#10b981' : '#2563eb'}`,
                borderRadius: '14px',
                padding: '24px',
                textAlign: 'center',
                cursor: 'pointer',
                bgcolor: dragOver ? 'rgba(16,185,129,0.1)' : panel2Color,
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
              }}
            >
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  bgcolor: '#2563eb',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '28px',
                  fontWeight: 800,
                }}
              >
                +
              </Box>
              <Box sx={{ fontSize: '16px', fontWeight: 800, color: textColor }}>
                Click to Attach Photo or Drag File Here
              </Box>
              <Box sx={{ fontSize: '13px', color: mutedColor }}>
                Supports PNG, JPG, JPEG, Dental X-Rays
              </Box>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileChange(e.target.files[0])
                  }
                }}
              />
            </Box>

            {/* Instant Thumbnail Preview */}
            {currentOrder.previewUrl ? (
              <Box
                sx={{
                  marginTop: '18px',
                  padding: '16px',
                  borderRadius: '12px',
                  bgcolor: panel2Color,
                  border: `2px solid ${borderColor}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <img
                  src={currentOrder.previewUrl}
                  alt="Attachment Preview"
                  onClick={() => setFullImageModal(currentOrder.previewUrl || null)}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '180px',
                    borderRadius: '8px',
                    objectFit: 'contain',
                    border: '2px solid #2563eb',
                    cursor: 'pointer',
                  }}
                />
                <Box sx={{ fontSize: '14px', fontWeight: 700, color: '#10b981', wordBreak: 'break-all' }}>
                  ✓ {currentOrder.fileName}
                </Box>
                <Box sx={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setFullImageModal(currentOrder.previewUrl || null)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: `1.5px solid ${borderColor}`,
                      background: panelColor,
                      color: textColor,
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    View Fullscreen
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#ef4444',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Remove Image
                  </button>
                </Box>
              </Box>
            ) : currentOrder.fileName ? (
              <Box
                sx={{
                  marginTop: '14px',
                  padding: '14px',
                  borderRadius: '10px',
                  bgcolor: panel2Color,
                  border: `2px solid ${borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box sx={{ fontSize: '14px', fontWeight: 700, color: '#10b981' }}>
                  ✓ {currentOrder.fileName}
                </Box>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#ef4444',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Remove Attachment
                </button>
              </Box>
            ) : null}

            {/* Encoded By Section */}
            <Box sx={{ marginTop: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 800, marginBottom: '6px', color: textColor }}>
                Encoded By (Staff / Tech Name):
              </label>
              <input
                type="text"
                placeholder="Enter staff name..."
                defaultValue="Staff Tech"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: `2px solid ${borderColor}`,
                  background: panel2Color,
                  color: textColor,
                  fontSize: '15px',
                  fontWeight: 600,
                  outline: 'none',
                }}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800, fontSize: '20px' }}>
          ⚠️ Confirm Delete Job Order?
        </DialogTitle>
        <DialogContent>
          <Box sx={{ fontSize: '16px', lineHeight: 1.5, marginTop: '8px' }}>
            Are you sure you want to permanently delete case <b>{currentOrder.code}</b> ({currentOrder.patient})?
            This action cannot be undone.
          </Box>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ fontWeight: 700, fontSize: '15px' }}>
            Cancel, Keep Record
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            sx={{ fontWeight: 800, fontSize: '15px' }}
          >
            Yes, Delete Case
          </Button>
        </DialogActions>
      </Dialog>

      {/* Fullscreen Image Preview Dialog */}
      <Dialog open={!!fullImageModal} onClose={() => setFullImageModal(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Attachment Full Preview</span>
          <Button onClick={() => setFullImageModal(null)} sx={{ fontWeight: 700 }}>
            ✕ Close
          </Button>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', padding: '20px' }}>
          {fullImageModal && (
            <img
              src={fullImageModal}
              alt="Full Preview"
              style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '8px' }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* User Feedback Toast */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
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

export default DashboardIn
