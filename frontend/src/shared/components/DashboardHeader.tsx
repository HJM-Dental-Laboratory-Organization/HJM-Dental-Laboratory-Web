import React, { useState, useEffect } from 'react'
import { Box, Typography } from '@mui/material'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

interface StatItem {
  label: string
  value: string | number
  color?: string
}

interface DashboardHeaderProps {
  title?: string
  subtitle?: string
  stats?: StatItem[]
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  subtitle,
  stats = [],
}) => {
  const { user } = useAuth()
  const { darkMode } = useTheme()
  const [currentTime, setCurrentTime] = useState<string>('--:--:--')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const pad = (n: number) => String(n).padStart(2, '0')
      setCurrentTime(`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`)
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  const u = user as any
  const displayName =
    u?.name ||
    u?.fullName ||
    (u?.firstName && u?.lastName ? `${u.firstName} ${u.lastName}` : '') ||
    u?.username ||
    (u?.email ? u.email.split('@')[0] : 'Administrator')

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((w: string) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'AD'

  const greetingTitle = title || `Good day, ${displayName}!`

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '20px',
        alignItems: 'stretch',
      }}
    >
      {/* Welcome / Stats Card */}
      <Box
        sx={{
          flex: 1,
          minWidth: '280px',
          bgcolor: darkMode ? '#171a21' : '#ffffff',
          border: `1px solid ${darkMode ? '#2a2f3a' : '#e5e7eb'}`,
          borderRadius: '14px',
          padding: '18px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: darkMode
            ? '0 4px 20px rgba(0,0,0,0.25)'
            : '0 4px 20px rgba(0,0,0,0.04)',
        }}
      >
        <Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: '18px',
              color: darkMode ? '#f1f5f9' : '#0f172a',
              marginBottom: '6px',
            }}
          >
            {greetingTitle}
          </Typography>
          {subtitle && (
            <Typography
              variant="body2"
              sx={{ color: darkMode ? '#94a3b8' : '#64748b', marginBottom: '8px' }}
            >
              {subtitle}
            </Typography>
          )}

          {stats.length > 0 && (
            <Box sx={{ display: 'flex', gap: '20px', marginTop: '4px' }}>
              {stats.map((s, idx) => (
                <Box key={idx}>
                  <Typography
                    variant="caption"
                    sx={{ color: darkMode ? '#94a3b8' : '#64748b', fontSize: '11px', display: 'block' }}
                  >
                    {s.label}
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 800,
                      color: s.color || (darkMode ? '#38bdf8' : '#0284c7'),
                      fontSize: '17px',
                    }}
                  >
                    {s.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* User Badge / Avatar */}
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 800,
            fontSize: '16px',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)',
            border: '2px solid rgba(255,255,255,0.2)',
          }}
        >
          {initials}
        </Box>
      </Box>

      {/* Live Digital Clock Card */}
      <Box
        sx={{
          bgcolor: darkMode ? '#171a21' : '#ffffff',
          border: `1px solid ${darkMode ? '#2a2f3a' : '#e5e7eb'}`,
          borderRadius: '14px',
          padding: '18px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '160px',
          boxShadow: darkMode
            ? '0 4px 20px rgba(0,0,0,0.25)'
            : '0 4px 20px rgba(0,0,0,0.04)',
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: darkMode ? '#94a3b8' : '#64748b',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            fontSize: '10px',
            fontWeight: 600,
            marginBottom: '4px',
          }}
        >
          Live Time
        </Typography>
        <Typography
          sx={{
            fontFamily: 'monospace',
            fontWeight: 800,
            fontSize: '22px',
            letterSpacing: '2px',
            color: darkMode ? '#38bdf8' : '#0284c7',
          }}
        >
          {currentTime}
        </Typography>
      </Box>
    </Box>
  )
}
export default DashboardHeader
