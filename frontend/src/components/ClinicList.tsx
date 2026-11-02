import { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Button,
  Card,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
} from '@mui/material'
import { Search as SearchIcon, Add as AddIcon, Edit as EditIcon } from '@mui/icons-material'
import { clinicService } from '../services'
import { Clinic } from '../types/api'
import { ClinicForm } from './ClinicForm'

export function ClinicList() {
  const [clinics, setClinics] = useState<Clinic[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null)

  useEffect(() => {
    loadClinics()
  }, [])

  const loadClinics = async () => {
    try {
      const response = await clinicService.getAll()
      setClinics(response.value)
      setLoading(false)
    } catch (error) {
      console.error('Failed to load clinics:', error)
      setLoading(false)
    }
  }

  const filteredClinics = useMemo(
    () =>
      clinics.filter(
        (clinic) =>
          clinic.clinicName.toLowerCase().includes(search.toLowerCase()) ||
          clinic.clinicAddress?.toLowerCase().includes(search.toLowerCase()),
      ),
    [clinics, search],
  )

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Clinics</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setSelectedClinic(null)
            setShowForm(true)
          }}
        >
          Add Clinic
        </Button>
      </Box>

      <Card sx={{ mb: 3 }}>
        <Box sx={{ p: 2 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search clinics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    Loading clinics...
                  </TableCell>
                </TableRow>
              ) : filteredClinics.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No clinics found
                  </TableCell>
                </TableRow>
              ) : (
                filteredClinics.map((clinic) => (
                  <TableRow key={clinic.clinicID}>
                    <TableCell>{clinic.clinicID}</TableCell>
                    <TableCell>{clinic.clinicName}</TableCell>
                    <TableCell>{clinic.clinicAddress}</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedClinic(clinic)
                          setShowForm(true)
                        }}
                      >
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <ClinicForm
        open={showForm}
        onClose={() => {
          setShowForm(false)
          setSelectedClinic(null)
        }}
        onSubmit={async () => {
          await loadClinics()
          setShowForm(false)
          setSelectedClinic(null)
        }}
        clinic={selectedClinic}
      />
    </Box>
  )
}
