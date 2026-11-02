import React, { useState, useEffect } from 'react'
import { Box } from '@mui/material'
import { jobOrderService } from '../services'
import { useTheme } from '../context/ThemeContext'

interface PickupRecord {
  id: number
  dentist: string
  date: string
  messenger: string
  receivedBy: string
  time: string
  pickupStatus: string
  note: string
}

const PickupMonitoring: React.FC = () => {
  const { darkMode } = useTheme()
  const [pickupData, setPickupData] = useState<PickupRecord[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [formData, setFormData] = useState<PickupRecord | null>(null)
  // Fetch pickup records from backend
  useEffect(() => {
    async function fetchPickupRecords() {
      try {
        const jobOrdersRes = await jobOrderService.getAll()
        const jobOrders = jobOrdersRes.value || []
        const mappedPickup: PickupRecord[] = jobOrders.slice(0, 20).map((j: any) => ({
          id: j.jobOrderID,
          dentist: j.dentistName || '',
          date: j.pickupDate || j.dateAdded || '',
          messenger: j.messengerName || '',
          receivedBy: j.receivedBy || '',
          time: j.pickupTime || '',
          pickupStatus: j.pickupStatus || 'Pending',
          note: j.note || '',
        }))
        setPickupData(mappedPickup)
        if (mappedPickup.length > 0) {
          setCurrentIndex(0)
          setFormData(mappedPickup[0])
        }
      } catch (err) {
        // Optionally handle error
      }
    }
    fetchPickupRecords()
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

  const handlePrevious = () => {
    const newIndex = Math.max(0, currentIndex - 1)
    setCurrentIndex(newIndex)
    if (pickupData[newIndex]) setFormData(pickupData[newIndex])
  }

  const handleNext = () => {
    const newIndex = Math.min(pickupData.length - 1, currentIndex + 1)
    setCurrentIndex(newIndex)
    if (pickupData[newIndex]) setFormData(pickupData[newIndex])
  }

  const handleAdd = () => {
    const newRecord: PickupRecord = {
      id: Math.max(...pickupData.map((p) => p.id), 0) + 1,
      dentist: '',
      date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      messenger: '',
      receivedBy: '',
      time: new Date().toLocaleTimeString('en-GB'),
      pickupStatus: 'Pending',
      note: '',
    }
    setPickupData([...pickupData, newRecord])
    setCurrentIndex(pickupData.length)
    setFormData(newRecord)
  }

  const handleSave = () => {
    if (!formData) return
    const updatedData = [...pickupData]
    updatedData[currentIndex] = formData
    setPickupData(updatedData)
    alert('Pickup record saved successfully!')
  }

  const handleErase = () => {
    if (pickupData.length === 0) {
      alert('No records to erase')
      return
    }
    if (
      window.confirm(
        `Are you sure you want to delete this pickup record for ${formData?.dentist || 'this entry'}?`,
      )
    ) {
      const updatedData = pickupData.filter((_, index) => index !== currentIndex)
      setPickupData(updatedData)
      if (updatedData.length > 0) {
        const newIndex = Math.min(currentIndex, updatedData.length - 1)
        setCurrentIndex(newIndex)
        setFormData(updatedData[newIndex])
      } else {
        setFormData(null)
        setCurrentIndex(0)
      }
      alert('Record deleted successfully!')
    }
  }

  const handleInputChange = (field: keyof PickupRecord, value: string) => {
    if (!formData) return
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null))
  }

  const getStatusColor = (status: string) => {
    if (status === 'Completed') return '#39d98a'
    if (status === 'Pending') return '#ffb020'
    return mutedColor
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: '24px' }}>
      {/* Welcome Card */}
      <Box
        sx={{
          display: 'flex',
          gap: '16px',
          marginBottom: '24px',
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
              Welcome to Pick-up Monitoring!
            </p>
            <Box sx={{ display: 'flex', gap: '24px', marginTop: '6px' }}>
              <Box>
                <div style={{ fontSize: '13px', color: mutedColor }}>Total Records</div>
                <b
                  style={{
                    fontSize: '18px',
                    color: '#2f7dff',
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                  }}
                >
                  {pickupData.length}
                </b>
              </Box>
              <Box>
                <div style={{ fontSize: '13px', color: mutedColor }}>Completed</div>
                <b
                  style={{
                    fontSize: '18px',
                    color: '#39d98a',
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                  }}
                >
                  {pickupData.filter((p) => p.pickupStatus === 'Completed').length}
                </b>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Form Section */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Pickup Record Details</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handlePrevious}
              style={{
                padding: '8px 12px',
                backgroundColor: panel2Color,
                color: textColor,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              ◀ Prev
            </button>
            <button
              onClick={handleNext}
              style={{
                padding: '8px 12px',
                backgroundColor: panel2Color,
                color: textColor,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              Next ▶
            </button>
            <button
              onClick={handleAdd}
              style={{
                padding: '8px 12px',
                backgroundColor: '#2f7dff',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              + Add
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            marginBottom: '20px',
          }}
        >
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Date
            </label>
            <input
              type="text"
              value={formData ? formData.date : ''}
              onChange={(e) => handleInputChange('date', e.target.value)}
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
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Time
            </label>
            <input
              type="text"
              value={formData ? formData.time : ''}
              onChange={(e) => handleInputChange('time', e.target.value)}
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
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Messenger
            </label>
            <input
              type="text"
              value={formData ? formData.messenger : ''}
              onChange={(e) => handleInputChange('messenger', e.target.value)}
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
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Dentist
            </label>
            <input
              type="text"
              value={formData ? formData.dentist : ''}
              onChange={(e) => handleInputChange('dentist', e.target.value)}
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
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Received By
            </label>
            <input
              type="text"
              value={formData ? formData.receivedBy : ''}
              onChange={(e) => handleInputChange('receivedBy', e.target.value)}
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
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Status
            </label>
            <select
              value={formData ? formData.pickupStatus : 'Pending'}
              onChange={(e) => handleInputChange('pickupStatus', e.target.value)}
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
              }}
            >
              <option>Pending</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Note
            </label>
            <textarea
              value={formData ? formData.note : ''}
              onChange={(e) => handleInputChange('note', e.target.value)}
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
                minHeight: '80px',
                resize: 'vertical',
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button
            onClick={handleSave}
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
            Save/Update
          </button>
          <button
            onClick={handleErase}
            style={{
              padding: '8px 16px',
              backgroundColor: '#ff4d4f',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            Erase
          </button>
        </div>
      </Box>

      {/* Table Section */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: tableHeaderBg }}>
              <th
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}
              >
                Dentist
              </th>
              <th
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}
              >
                Date
              </th>
              <th
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}
              >
                Messenger
              </th>
              <th
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}
              >
                Received By
              </th>
              <th
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}
              >
                Time
              </th>
              <th
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}
              >
                Status
              </th>
              <th
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}
              >
                Note
              </th>
            </tr>
          </thead>
          <tbody>
            {pickupData.map((record, index) => (
              <tr
                key={record.id}
                style={{
                  backgroundColor: index % 2 === 0 ? tableRowBg : tableRowAltBg,
                  borderBottom: `1px solid ${borderColor}`,
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = tableRowAltBg
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor =
                    index % 2 === 0 ? tableRowBg : tableRowAltBg
                }}
                onClick={() => {
                  setCurrentIndex(index)
                  setFormData(record)
                }}
              >
                <td
                  style={{
                    padding: '12px 16px',
                    fontSize: '13px',
                    color: textColor,
                    borderRight: `1px solid ${borderColor}`,
                  }}
                >
                  {record.dentist}
                </td>
                <td
                  style={{
                    padding: '12px 16px',
                    fontSize: '13px',
                    color: textColor,
                    borderRight: `1px solid ${borderColor}`,
                  }}
                >
                  {record.date}
                </td>
                <td
                  style={{
                    padding: '12px 16px',
                    fontSize: '13px',
                    color: textColor,
                    borderRight: `1px solid ${borderColor}`,
                  }}
                >
                  {record.messenger}
                </td>
                <td
                  style={{
                    padding: '12px 16px',
                    fontSize: '13px',
                    color: textColor,
                    borderRight: `1px solid ${borderColor}`,
                  }}
                >
                  {record.receivedBy}
                </td>
                <td
                  style={{
                    padding: '12px 16px',
                    fontSize: '13px',
                    color: textColor,
                    borderRight: `1px solid ${borderColor}`,
                  }}
                >
                  {record.time}
                </td>
                <td
                  style={{
                    padding: '12px 16px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: getStatusColor(record.pickupStatus),
                    borderRight: `1px solid ${borderColor}`,
                  }}
                >
                  {record.pickupStatus}
                </td>
                <td style={{ padding: '12px 16px', fontSize: '13px', color: textColor }}>
                  {record.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    </Box>
  )
}

export default PickupMonitoring
