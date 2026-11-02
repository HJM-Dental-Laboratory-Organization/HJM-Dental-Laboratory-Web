import React from 'react'
import { Box, Typography, Paper, Button, Avatar } from '@mui/material'

export default function OutCases() {
  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Out-Cases Dashboard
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
              Here are your out-cases for today.
            </Typography>
            <Box sx={{ display: 'flex', gap: 3, mt: 1 }}>
              <Box>
                <span style={{ color: '#a8b0bd', fontSize: 13 }}>Total Out-Cases</span>
                <b style={{ color: '#2f7dff', fontSize: 18 }}>5</b>
              </Box>
              <Box>
                <span style={{ color: '#a8b0bd', fontSize: 13 }}>Closed</span>
                <b style={{ color: '#39d98a', fontSize: 18 }}>3</b>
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
      {/* Out-Cases Section */}
      <Paper sx={{ p: 3, borderRadius: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Out-Cases</Typography>
          <input
            type="search"
            placeholder="Search out-cases…"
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
        {/* Example out-cases table could go here */}
        <Box sx={{ color: '#a8b0bd', fontSize: 13 }}>No out-cases to display.</Box>
      </Paper>
      <Box sx={{ color: '#a8b0bd', fontSize: 12, textAlign: 'center', mt: 2 }}>
        © HJM Dental Laboratory · v1.0
      </Box>
    </Box>
  )
}
