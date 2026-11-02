import React, { useState } from 'react'
import { Box } from '@mui/material'
import { useTheme } from '../context/ThemeContext'

interface DueItem {
  id?: number
  caseType: string
  dentist: string
  code: string
  description: string
  dateIn: string
  time: string
  patient: string
  dueDate: string
  dueTime: string
  status: string
}

const sampleDueItems: DueItem[] = [
  {
    id: 1,
    caseType: 'Retainer',
    dentist: 'Dr. Smith',
    code: 'R-18093',
    description: 'u/l hawley retainer',
    dateIn: '24/03/2025',
    time: '09:00',
    patient: 'Jane Doe',
    dueDate: '26-Mar-25',
    dueTime: '--',
    status: 'New',
  },
  {
    id: 2,
    caseType: 'Porcelain',
    dentist: 'Dr. Adams',
    code: 'PFM-18113',
    description: 'u/2 units pfm',
    dateIn: '24/03/2025',
    time: '10:30',
    patient: 'John Lee',
    dueDate: '26-Mar-25',
    dueTime: '--',
    status: 'New',
  },
  {
    id: 3,
    caseType: 'PLASTIC J.C.',
    dentist: 'Dr. Cruz',
    code: 'PLSJ8087',
    description: 'u/1 unit plastic jac',
    dateIn: '24/03/2025',
    time: '11:00',
    patient: 'Maria S.',
    dueDate: '26-Mar-25',
    dueTime: '--',
    status: 'New',
  },
  {
    id: 4,
    caseType: 'DENTURE',
    dentist: 'Dr. Gomez',
    code: 'D-18091',
    description: 'u/ant post',
    dateIn: '24/03/2025',
    time: '13:00',
    patient: 'Paul T.',
    dueDate: '26-Mar-25',
    dueTime: '--',
    status: 'New',
  },
]

const DashboardDue: React.FC = () => {
  const { darkMode } = useTheme()
  const [dueItems, setDueItems] = useState<DueItem[]>(sampleDueItems)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const itemsPerPage = 10

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'
  const tableHeaderBg = darkMode ? '#1d222b' : '#f1f4f9'
  const tableRowBg = darkMode ? '#171a21' : '#ffffff'
  const tableRowAltBg = darkMode ? '#0f1115' : '#f1f4f9'

  // Helper function to parse due date and determine status
  const getDueStatus = (dueDateStr: string): 'overdue' | 'today' | 'upcoming' => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    let dueDate: Date
    if (dueDateStr.includes('-')) {
      const parts = dueDateStr.split('-')
      const monthMap: { [key: string]: number } = {
        Jan: 0,
        Feb: 1,
        Mar: 2,
        Apr: 3,
        May: 4,
        Jun: 5,
        Jul: 6,
        Aug: 7,
        Sep: 8,
        Oct: 9,
        Nov: 10,
        Dec: 11,
      }
      const day = parseInt(parts[0])
      const month = monthMap[parts[1]] || 0
      const year = 2000 + parseInt(parts[2])
      dueDate = new Date(year, month, day)
    } else {
      const parts = dueDateStr.split('/')
      const day = parseInt(parts[0])
      const month = parseInt(parts[1]) - 1
      const year = parseInt(parts[2])
      dueDate = new Date(year, month, day)
    }

    dueDate.setHours(0, 0, 0, 0)

    if (dueDate < today) return 'overdue'
    if (dueDate.getTime() === today.getTime()) return 'today'
    return 'upcoming'
  }

  const getRowStyle = (item: DueItem) => {
    const status = getDueStatus(item.dueDate)
    let backgroundColor = panelColor

    if (status === 'overdue') {
      backgroundColor = darkMode ? 'rgba(255, 77, 79, 0.08)' : 'rgba(255, 77, 79, 0.06)'
    } else if (status === 'today') {
      backgroundColor = darkMode ? 'rgba(255, 193, 7, 0.08)' : 'rgba(255, 193, 7, 0.06)'
    }

    return backgroundColor
  }

  const getStatusBadge = (item: DueItem) => {
    const status = getDueStatus(item.dueDate)
    let bgColor = '#2f7dff'
    let textCol = '#ffffff'
    let label = 'Upcoming'

    if (status === 'overdue') {
      bgColor = '#ff4d4f'
      textCol = '#ffffff'
      label = 'OVERDUE'
    } else if (status === 'today') {
      bgColor = '#ffc107'
      textCol = '#000000'
      label = 'DUE TODAY'
    }

    return { bgColor, textCol, label }
  }

  const totalPages = Math.ceil(dueItems.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedItems = dueItems.slice(startIndex, startIndex + itemsPerPage)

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
              Welcome to Due Date Monitoring!
            </p>
            <Box sx={{ display: 'flex', gap: '24px', marginTop: '6px' }}>
              <Box>
                <div style={{ fontSize: '13px', color: mutedColor }}>Due Today</div>
                <b
                  style={{
                    fontSize: '18px',
                    color: '#2f7dff',
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                  }}
                >
                  8
                </b>
              </Box>
              <Box>
                <div style={{ fontSize: '13px', color: mutedColor }}>All Cases</div>
                <b
                  style={{
                    fontSize: '18px',
                    color: '#2f7dff',
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                  }}
                >
                  {dueItems.length}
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

      {/* Due Date Monitoring Section */}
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
            Due Date Monitoring
          </h3>
          <input
            type="text"
            placeholder="Search..."
            disabled={isLoading}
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
              opacity: isLoading ? 0.5 : 1,
              cursor: isLoading ? 'not-allowed' : 'text',
            }}
          />
        </Box>

        {error && (
          <Box
            sx={{
              padding: '16px',
              marginBottom: '16px',
              backgroundColor: darkMode ? 'rgba(255, 77, 79, 0.08)' : 'rgba(255, 77, 79, 0.06)',
              border: '1px solid #ff4d4f',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ color: '#ff4d4f', fontSize: '14px', fontWeight: 500 }}>
              Error loading due dates: {error}
            </div>
            <button
              onClick={() => setError(null)}
              style={{
                padding: '6px 12px',
                backgroundColor: '#ff4d4f',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 500,
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1'
              }}
            >
              Dismiss
            </button>
          </Box>
        )}

        {isLoading ? (
          <Box sx={{ padding: '48px 24px', textAlign: 'center' }}>
            <div
              style={{ fontSize: '16px', fontWeight: 600, color: textColor, marginBottom: '8px' }}
            >
              Loading due dates...
            </div>
            <div style={{ fontSize: '14px', color: mutedColor, marginBottom: '16px' }}>
              Please wait while we fetch your pending items
            </div>
            <Box sx={{ marginTop: '16px' }}>
              <div
                style={{
                  display: 'inline-block',
                  width: '40px',
                  height: '40px',
                  border: `3px solid ${panel2Color}`,
                  borderTop: '3px solid #2f7dff',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
            </Box>
          </Box>
        ) : (
          <>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginBottom: '12px',
              }}
            >
              <thead>
                <tr>
                  {[
                    'Case',
                    'Dentist',
                    'Code',
                    'Description',
                    'Date In',
                    'Time',
                    'Patient',
                    'Due Date',
                    'Due Time',
                    'Status',
                    'Action',
                  ].map((header) => (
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
                {paginatedItems.map((item, idx) => {
                  const badge = getStatusBadge(item)
                  return (
                    <tr
                      key={item.id || idx}
                      style={{
                        backgroundColor: getRowStyle(item),
                        transition: 'background-color 0.2s ease',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => {
                        const row = e.currentTarget
                        const status = getDueStatus(item.dueDate)
                        if (status === 'overdue') {
                          row.style.backgroundColor = darkMode
                            ? 'rgba(255, 77, 79, 0.15)'
                            : 'rgba(255, 77, 79, 0.12)'
                        } else if (status === 'today') {
                          row.style.backgroundColor = darkMode
                            ? 'rgba(255, 193, 7, 0.15)'
                            : 'rgba(255, 193, 7, 0.12)'
                        } else {
                          row.style.backgroundColor = darkMode ? '#202530' : '#f9fafb'
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = getRowStyle(item)
                      }}
                    >
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.caseType}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.dentist}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.code}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.description}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.dateIn}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.time}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.patient}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.dueDate}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                          color: textColor,
                        }}
                      >
                        {item.dueTime}
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '4px 8px',
                            backgroundColor: badge.bgColor,
                            color: badge.textCol,
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: 600,
                          }}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td
                        style={{
                          border: `1px solid ${borderColor}`,
                          padding: '8px 10px',
                          textAlign: 'left',
                          fontSize: '13px',
                        }}
                      >
                        <button
                          onClick={() => alert(`Marked item ${item.code} as delivered`)}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#39d98a',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 600,
                            transition: 'opacity 0.2s',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = '0.8'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = '1'
                          }}
                        >
                          Deliver
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {paginatedItems.length === 0 && (
              <Box sx={{ textAlign: 'center', padding: '24px', color: mutedColor }}>
                <p style={{ margin: 0, fontSize: '14px' }}>No due items found</p>
              </Box>
            )}

            {totalPages > 1 && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '8px',
                  marginTop: '16px',
                  paddingTop: '12px',
                  borderTop: `1px solid ${borderColor}`,
                }}
              >
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: currentPage === 1 ? panel2Color : '#2f7dff',
                    color: currentPage === 1 ? mutedColor : '#ffffff',
                    border: `1px solid ${borderColor}`,
                    borderRadius: '6px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: 500,
                    transition: 'all 0.2s',
                  }}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={{
                      padding: '6px 10px',
                      backgroundColor: currentPage === page ? '#2f7dff' : panel2Color,
                      color: currentPage === page ? '#ffffff' : textColor,
                      border: `1px solid ${borderColor}`,
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 500,
                      transition: 'all 0.2s',
                    }}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: currentPage === totalPages ? panel2Color : '#2f7dff',
                    color: currentPage === totalPages ? mutedColor : '#ffffff',
                    border: `1px solid ${borderColor}`,
                    borderRadius: '6px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: 500,
                    transition: 'all 0.2s',
                  }}
                >
                  Next
                </button>
              </Box>
            )}
          </>
        )}
      </Box>

      <Box sx={{ marginTop: '16px', color: mutedColor, fontSize: '12px', textAlign: 'center' }}>
        © HJM Dental Laboratory · v1.0
      </Box>
    </Box>
  )
}

export default DashboardDue
