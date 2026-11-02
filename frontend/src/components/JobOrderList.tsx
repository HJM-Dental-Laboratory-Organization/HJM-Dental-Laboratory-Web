import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  Chip,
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
import { Search as SearchIcon, Edit as EditIcon } from '@mui/icons-material'
import { jobOrderService } from '../services'
import { JobOrder } from '../types/api'

export function JobOrderList() {
  const [jobOrders, setJobOrders] = useState<JobOrder[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadJobOrders()
  }, [])

  const loadJobOrders = async () => {
    try {
      const response = await jobOrderService.getAll()
      setJobOrders(response.value)
      setLoading(false)
    } catch (error) {
      console.error('Failed to load job orders:', error)
      setLoading(false)
    }
  }

  const getStatusColor = (status: JobOrder['jobOrderStatus']) => {
    switch (status.toLowerCase()) {
      case 'new':
        return 'info'
      case 'in-progress':
        return 'warning'
      case 'completed':
        return 'success'
      case 'cancelled':
        return 'error'
      default:
        return 'default'
    }
  }

  const filteredOrders = jobOrders.filter(
    (order) =>
      order.jobOrderDescription?.toLowerCase().includes(search.toLowerCase()) ||
      order.client_name?.toLowerCase().includes(search.toLowerCase()) ||
      order.clinic_name?.toLowerCase().includes(search.toLowerCase()) ||
      order.jobOrderStatus?.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Job Orders</Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <Box sx={{ p: 2 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search job orders..."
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
                <TableCell>Client</TableCell>
                <TableCell>Clinic</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    Loading job orders...
                  </TableCell>
                </TableRow>
              ) : filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    No job orders found
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow key={order.jobOrderID}>
                    <TableCell>{order.jobOrderID}</TableCell>
                    <TableCell>{order.client_name}</TableCell>
                    <TableCell>{order.clinic_name}</TableCell>
                    <TableCell>{order.jobOrderDescription}</TableCell>
                    <TableCell>
                      <Chip
                        label={order.jobOrderStatus}
                        color={getStatusColor(order.jobOrderStatus)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {order.dateAdded ? new Date(order.dateAdded).toLocaleDateString() : ''}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => {
                          /* TODO: Open edit dialog */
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
    </Box>
  )
}
