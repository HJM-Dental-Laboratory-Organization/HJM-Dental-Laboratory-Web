import React, { useEffect, useMemo } from 'react'
import { Box, Button } from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'

import { clientService } from '../services'
import { useThemeColors, usePagination, useSnackbar } from '../hooks'
import { filterBySearchTerm } from '../utils'
import { SearchBox, Pagination, LoadingSpinner, ErrorBox, SnackbarNotification } from './shared'
import { ClientForm } from './ClientForm'
import type { Client } from '../types/api'

/**
 * Refactored ClientList component demonstrating modularized pattern
 * - Uses custom hooks for state management
 * - Uses service module for API calls
 * - Uses shared UI components
 * - Clean, maintainable code
 */
export const ClientListRefactored: React.FC = () => {
  // Custom hooks handle all state management
  const colors = useThemeColors()
  const { paginatedData, currentPage, totalPages, goToPage } = usePagination([], 10)
  const { open, message, severity, openSnackbar, closeSnackbar, showSuccess, showError } =
    useSnackbar()

  const [clients, setClients] = React.useState<Client[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [searchTerm, setSearchTerm] = React.useState('')
  const [showForm, setShowForm] = React.useState(false)

  // Filter and paginate
  const filteredClients = useMemo(
    () => filterBySearchTerm(clients, searchTerm, ['clientName', 'contactInfo']),
    [clients, searchTerm],
  )

  // Load clients on mount
  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await clientService.getAll()
      setClients(data.value || [])
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load clients'
      setError(errorMsg)
      showError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleAddClient = async () => {
    await loadClients()
    setShowForm(false)
    showSuccess('Client added successfully')
  }

  if (loading) return <LoadingSpinner message="Loading clients..." />

  return (
    <Box sx={{ bgcolor: colors.bgColor, color: colors.textColor, padding: '24px' }}>
      {/* Header with search and add button */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          gap: 2,
        }}
      >
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>Clients</h1>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowForm(true)}>
          Add Client
        </Button>
      </Box>

      {/* Search */}
      <SearchBox
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Search by name or contact info..."
      />

      {/* Error display */}
      {error && <ErrorBox message={error} />}

      {/* Table */}
      <Box
        sx={{
          bgcolor: colors.panelColor,
          border: `1px solid ${colors.borderColor}`,
          borderRadius: '12px',
          overflow: 'hidden',
          marginTop: '16px',
        }}
      >
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px',
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: colors.tableHeaderBg,
                borderBottom: `1px solid ${colors.borderColor}`,
              }}
            >
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>ID</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>Name</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>
                Contact Info
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((client: Client, idx: number) => (
              <tr
                key={client.clientID}
                style={{
                  backgroundColor: idx % 2 === 0 ? colors.tableRowBg : colors.tableRowAltBg,
                  borderBottom: `1px solid ${colors.borderColor}`,
                }}
              >
                <td style={{ padding: '12px 16px' }}>{client.clientID}</td>
                <td style={{ padding: '12px 16px' }}>{client.clientName}</td>
                <td style={{ padding: '12px 16px', color: colors.mutedColor }}>
                  {client.contactInfo}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>

      {/* Pagination */}
      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={goToPage} />

      {/* Form Dialog */}
      <ClientForm open={showForm} onClose={() => setShowForm(false)} onSubmit={handleAddClient} />

      {/* Snackbar Notification */}
      <SnackbarNotification
        open={open}
        message={message}
        severity={severity}
        onClose={closeSnackbar}
      />
    </Box>
  )
}

export default ClientListRefactored
