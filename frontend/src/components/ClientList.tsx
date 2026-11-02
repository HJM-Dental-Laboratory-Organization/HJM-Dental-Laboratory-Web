import { useState, useEffect, useMemo } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import AddIcon from '@mui/icons-material/Add'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import type { Client } from '../types/api'
import { clientService } from '../services'
import { ClientForm } from './ClientForm'

export function ClientList() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [query, setQuery] = useState('')

  const loadClients = async () => {
    try {
      setLoading(true)
      const data = await clientService.getAll()
      // API returns { value: Client[] }
      setClients(data.value || [])
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clients')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return clients
    return clients.filter(
      (c) =>
        (c.clientName || '').toLowerCase().includes(q) ||
        (c.contactInfo || '').toLowerCase().includes(q),
    )
  }, [clients, query])

  if (loading) {
    return <CircularProgress />
  }

  if (error) {
    return <Typography color="error">{error}</Typography>
  }

  return (
    <div>
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Typography variant="h4">Clients</Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowForm(true)}>
            Add Client
          </Button>
        </Box>
      </Box>

      <Typography sx={{ mb: 2 }} color="text.secondary">
        Showing {filtered.length} of {clients.length} clients
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Contact Info</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((client) => (
              <TableRow key={client.clientID}>
                <TableCell>{client.clientID}</TableCell>
                <TableCell>{client.clientName}</TableCell>
                <TableCell>{client.contactInfo}</TableCell>
                <TableCell>-</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <ClientForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={async () => {
          await loadClients()
          setShowForm(false)
        }}
      />
    </div>
  )
}
