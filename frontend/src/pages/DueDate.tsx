import React from 'react'
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Avatar,
} from '@mui/material'

export default function DueDate() {
  return (
    <Box>
      {/* Topbar title */}
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Due Date Monitoring
      </Typography>
      {/* Welcome and Clock */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Paper
          sx={{ flex: 1, p: 3, display: 'flex', alignItems: 'center', gap: 3, borderRadius: 2 }}
        >
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              Welcome back, E.delacruz!
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Here are your due dates for today.
            </Typography>
            <Box sx={{ display: 'flex', gap: 3, mt: 1 }}>
              <Box>
                <span style={{ color: '#a8b0bd', fontSize: 13 }}>Total Due</span>
                <b style={{ color: '#2f7dff', fontSize: 18 }}>12</b>
              </Box>
              <Box>
                <span style={{ color: '#a8b0bd', fontSize: 13 }}>Overdue</span>
                <b style={{ color: '#ff4d4f', fontSize: 18 }}>2</b>
              </Box>
            </Box>
          </Box>
          <Avatar src="/avatar.png" sx={{ width: 48, height: 48 }} />
        </Paper>
        <Paper
          sx={{
            minWidth: 160,
            p: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 2,
          }}
        >
          <Typography variant="h4" sx={{ color: '#2f7dff', fontWeight: 700 }}>
            12:34
          </Typography>
        </Paper>
      </Box>
      {/* Due Date Table Section */}
      <Paper sx={{ p: 3, borderRadius: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Due Dates</Typography>
          <input
            type="search"
            placeholder="Search due dates, clinics…"
            style={{
              maxWidth: 300,
              padding: '8px 14px',
              borderRadius: 999,
              border: '1px solid #2a2f3a',
              background: '#171a21',
              color: '#e7ecf3',
              outline: 'none',
            }}
          />
        </Box>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Clinic</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {/* Example rows */}
            <TableRow>
              <TableCell>Smile Dental</TableCell>
              <TableCell>Juan Dela Cruz</TableCell>
              <TableCell>2025-11-03</TableCell>
              <TableCell>
                <span style={{ color: '#ffb020' }}>Pending</span>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Happy Teeth</TableCell>
              <TableCell>Maria Santos</TableCell>
              <TableCell>2025-11-02</TableCell>
              <TableCell>
                <span style={{ color: '#ff4d4f' }}>Overdue</span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Paper>
      <Box sx={{ color: '#a8b0bd', fontSize: 12, textAlign: 'center', mt: 2 }}>
        © HJM Dental Laboratory · v1.0
      </Box>
    </Box>
  )
}
