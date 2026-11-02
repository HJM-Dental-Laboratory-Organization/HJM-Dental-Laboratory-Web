import React from 'react'
import { Box, Typography } from '@mui/material'

export default function Home() {
  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Welcome to HJM Clinic Dashboard
      </Typography>
      <Typography variant="body1">Select a section from the sidebar to get started.</Typography>
    </Box>
  )
}
