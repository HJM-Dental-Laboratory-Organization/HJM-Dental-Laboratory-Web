import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Box } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Pagination } from '../shared/ui'
import { clientService, jobOrderService } from '../services'
import { useEventStream } from '../hooks/useEventStream'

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

const DashboardDue: React.FC = () => {
  const { darkMode } = useTheme()
  const [dueItems, setDueItems] = useState<DueItem[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const itemsPerPage = 10

  const loadDueItems = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [ordersRes, clientsRes] = await Promise.all([
        jobOrderService.getAll(),
        clientService.getAll().catch(() => []),
      ])
      const ordersList: any[] = Array.isArray((ordersRes as any)?.data)
        ? (ordersRes as any).data
        : Array.isArray(ordersRes)
          ? ordersRes
          : []
      const clientsList: any[] = Array.isArray((clientsRes as any)?.data)
        ? (clientsRes as any).data
        : Array.isArray(clientsRes)
          ? clientsRes
          : []
      const clientMap = new Map<number, string>()
      clientsList.forEach((cl) => clientMap.set(cl.clientID, cl.clientName))

      const activeDue = ordersList
        .filter((o) => {
          const st = String(o.jobOrderStatus || '').toLowerCase()
          return o.dueDate && !['completed', 'declined', 'cancelled'].includes(st)
        })
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
        .map((o): DueItem => {
          const desc = String(o.jobOrderDescription || '').trim()
          const typeMatch = desc.match(/Type:\s*([^|]+)/i)
          return {
            id: o.jobOrderID,
            caseType: typeMatch ? typeMatch[1].trim() : 'Restoration',
            dentist: clientMap.get(o.clientID) || `Client #${o.clientID}`,
            code: `#${o.jobOrderID}`,
            description: desc.split('|')[0]?.trim() || 'Dental Case',
            dateIn: o.dateAdded
              ? new Date(o.dateAdded).toLocaleDateString('en-GB')
              : '—',
            time: o.timeAdded ? String(o.timeAdded).slice(0, 5) : '--',
            patient: o.patientName || 'Unnamed Patient',
            dueDate: new Date(o.dueDate).toISOString().split('T')[0],
            dueTime: '17:00',
            status: String(o.jobOrderStatus || 'needs-review'),
          }
        })

      setDueItems(activeDue)
    } catch {
      setError('Failed to load due dates from database.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDueItems()
  }, [loadDueItems])

  useEventStream(() => {
    loadDueItems()
  })

  const filteredDueItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return dueItems
    return dueItems.filter(
      (item) =>
        item.caseType.toLowerCase().includes(q) ||
        item.dentist.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.patient.toLowerCase().includes(q),
    )
  }, [dueItems, searchTerm])

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'

  // Helper function to parse due date and determine status
  const getDueStatus = (dueDateStr: string): 'overdue' | 'today' | 'upcoming' => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const dueDate = new Date(dueDateStr)
    if (isNaN(dueDate.getTime())) return 'upcoming'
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

  const totalPages = Math.ceil(filteredDueItems.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedItems = filteredDueItems.slice(startIndex, startIndex + itemsPerPage)

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      <DashboardHeader
        title="Due Date Monitoring"
        subtitle="Track impending delivery deadlines and case milestones"
        stats={[
          { label: 'Total Due', value: filteredDueItems.length },
          { label: 'Page', value: `${currentPage} of ${totalPages || 1}` },
        ]}
      />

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
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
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
                          onClick={async () => {
                            if (!item.id) return
                            try {
                              await jobOrderService.update(item.id, { jobOrderStatus: 'completed' as any })
                              loadDueItems()
                            } catch {
                              setError(`Failed to mark ${item.code} as delivered.`)
                            }
                          }}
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
              <Box sx={{ mt: 2 }}>
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  totalItems={filteredDueItems.length}
                  pageSize={itemsPerPage}
                  itemLabel="cases"
                  onPageChange={setCurrentPage}
                />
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
