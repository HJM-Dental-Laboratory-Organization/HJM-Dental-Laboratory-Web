import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import { ArrowLeft, Compass } from 'lucide-react'
import { useDesign } from '../theme/design'
import { Button } from '../shared/ui'

const NotFound: React.FC = () => {
  const { c, fonts } = useDesign()
  const navigate = useNavigate()

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: c.bg,
        color: c.text,
        fontFamily: fonts.body,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Box
        sx={{
          maxWidth: 440,
          width: '100%',
          bgcolor: c.surface,
          border: `1px solid ${c.border}`,
          borderRadius: '20px',
          p: 4,
          textAlign: 'center',
          boxShadow: c.shadow,
        }}
      >
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: c.primarySoft,
            color: c.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <Compass size={26} aria-hidden />
        </Box>
        <Box
          component="h1"
          sx={{
            m: 0,
            fontFamily: fonts.display,
            fontSize: '1.6rem',
            fontWeight: 800,
            mb: 1,
          }}
        >
          Page Not Found
        </Box>
        <Box sx={{ fontSize: '0.95rem', color: c.textSoft, mb: 3 }}>
          The page you requested does not exist or has been moved.
        </Box>
        <Button
          variant="primary"
          size="md"
          icon={<ArrowLeft size={16} aria-hidden />}
          onClick={() => navigate('/')}
        >
          Back to Home
        </Button>
      </Box>
    </Box>
  )
}

export default NotFound
