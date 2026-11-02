import React, { useState, useEffect } from 'react'
import { Box, Typography, Chip } from '@mui/material'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export interface StatItem {
  label: string
  value: string | number
  color?: string
}

export interface DashboardHeaderProps {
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
  const [currentDate, setCurrentDate] = useState<string>('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const pad = (n: number) => String(n).padStart(2, '0')
      let hours = now.getHours()
      const ampm = hours >= 12 ? 'PM' : 'AM'
      hours = hours % 12 || 12
      setCurrentTime(`${pad(hours)}:${pad(now.getMinutes())}:${pad(now.getSeconds())} ${ampm}`)

      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
      setCurrentDate(now.toLocaleDateString(undefined, options))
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

  const panelBg = darkMode ? '#131b2e' : '#ffffff'
  const borderCol = darkMode ? '#334155' : '#cbd5e1'
  const textCol = darkMode ? '#ffffff' : '#0f172a'
  const subTextCol = darkMode ? '#94a3b8' : '#475569'

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        marginBottom: '24px',
      }}
    >
      {/* Top Banner: Greeting + Live Clock */}
      <Box
        sx={{
          bgcolor: panelBg,
          border: `2px solid ${borderCol}`,
          borderRadius: '16px',
          padding: { xs: '18px 20px', md: '22px 28px' },
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          boxShadow: darkMode
            ? '0 8px 24px rgba(0,0,0,0.35)'
            : '0 4px 20px rgba(15,23,42,0.06)',
        }}
      >
        {/* Left: Avatar + Title + Subtitle */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '18px', flex: 1, minWidth: '280px' }}>
          <Box
            sx={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              bgcolor: '#2563eb',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '20px',
              border: '3px solid #38bdf8',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(37,99,235,0.35)',
            }}
          >
            {initials}
          </Box>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '20px', md: '24px' },
                color: textCol,
                lineHeight: 1.25,
                marginBottom: '4px',
              }}
            >
              {greetingTitle}
            </Typography>
            {subtitle && (
              <Typography
                variant="body1"
                sx={{
                  color: subTextCol,
                  fontSize: '15px',
                  fontWeight: 500,
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Right: Live Digital Clock & Date Display */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            bgcolor: darkMode ? '#0b0f19' : '#f8fafc',
            border: `2px solid ${borderCol}`,
            borderRadius: '12px',
            padding: '10px 18px',
          }}
        >
          <Box sx={{ fontSize: '24px', lineHeight: 1 }}>🕒</Box>
          <Box sx={{ textAlign: 'right' }}>
            <Box
              sx={{
                fontFamily: 'monospace, system-ui',
                fontWeight: 800,
                fontSize: '20px',
                color: '#38bdf8',
                letterSpacing: '1px',
                lineHeight: 1.2,
              }}
            >
              {currentTime}
            </Box>
            <Box sx={{ fontSize: '13px', fontWeight: 600, color: subTextCol }}>
              {currentDate || 'Live Time'}
            </Box>
          </Box>
          <Chip
            label="Live Time"
            size="small"
            sx={{
              bgcolor: 'rgba(56, 189, 248, 0.15)',
              color: '#38bdf8',
              fontWeight: 700,
              fontSize: '11px',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              display: { xs: 'none', sm: 'inline-flex' },
            }}
          />
        </Box>
      </Box>

      {/* KPI Stats Row (if provided) */}
      {stats.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(1, 1fr)',
              sm: 'repeat(2, 1fr)',
              md: `repeat(${Math.min(stats.length, 4)}, 1fr)`,
            },
            gap: '14px',
          }}
        >
          {stats.map((stat, idx) => {
            const cardColor = stat.color || '#3b82f6'
            return (
              <Box
                key={idx}
                sx={{
                  bgcolor: panelBg,
                  border: `2px solid ${borderCol}`,
                  borderLeft: `6px solid ${cardColor}`,
                  borderRadius: '12px',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: darkMode
                    ? '0 4px 12px rgba(0,0,0,0.25)'
                    : '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '13px',
                      fontWeight: 700,
                      color: subTextCol,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {stat.label}
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 800,
                      fontSize: '26px',
                      color: cardColor,
                      lineHeight: 1.15,
                      marginTop: '2px',
                    }}
                  >
                    {stat.value}
                  </Typography>
                </Box>
              </Box>
            )
          })}
        </Box>
      )}
    </Box>
  )
}

export default DashboardHeader
