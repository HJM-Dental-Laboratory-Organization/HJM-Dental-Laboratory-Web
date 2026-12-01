import React from 'react'
import { Snackbar, Alert } from '@mui/material'
import { SnackbarSeverity } from '../../hooks/useSnackbar'

interface SnackbarNotificationProps {
  open: boolean
  message: string
  severity: SnackbarSeverity
  onClose: () => void
  autoHideDuration?: number
}

/**
 * Reusable Snackbar notification component
 */
export const SnackbarNotification: React.FC<SnackbarNotificationProps> = ({
  open,
  message,
  severity,
  onClose,
  autoHideDuration = 6000,
}) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{ top: '24px !important', right: '24px !important', zIndex: 9999 }}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        sx={{
          width: '100%',
          fontSize: '0.92rem',
          fontWeight: 600,
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  )
}

export default SnackbarNotification
