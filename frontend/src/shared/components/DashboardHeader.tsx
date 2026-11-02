import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Box } from '@mui/material'
import { CheckCircle2, Clock, XCircle, Layers, PlusCircle, Calendar } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useDesign, toneColors, Tone } from '../../theme/design'

export interface StatItem {
  label: string
  value: string | number
  tone?: Tone
  color?: string
}

export interface DashboardHeaderProps {
  title?: string
  subtitle?: string
  stats?: StatItem[]
  action?: React.ReactNode
}

const statToneConfig: Record<Tone, { icon: React.ElementType; colorKey: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' }> = {
  primary: { icon: Layers, colorKey: 'primary' },
  success: { icon: CheckCircle2, colorKey: 'success' },
  warning: { icon: Clock, colorKey: 'warning' },
  danger: { icon: XCircle, colorKey: 'danger' },
  info: { icon: Layers, colorKey: 'info' },
  neutral: { icon: Layers, colorKey: 'neutral' },
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  subtitle,
  stats = [],
  action,
}) => {
  const { user } = useAuth()
  const { c, fonts } = useDesign()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const u = user as any
  const displayName =
    u?.name ||
    u?.fullName ||
    (u?.firstName && u?.lastName ? `${u.firstName} ${u.lastName}` : '') ||
    u?.username ||
    (u?.email ? u.email.split('@')[0] : 'Administrator')

  const heading = title || `Good day, ${displayName}!`
  const timeText = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })
  const dateText = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '24px' }}>
      {/* Page Title & Status Strip */}
      <Box
        component="header"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box
            component="h1"
            sx={{
              margin: 0,
              fontFamily: fonts.display,
              fontSize: { xs: '1.6rem', md: '1.9rem' },
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: c.text,
            }}
          >
            {heading}
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '6px',
              fontSize: '0.9rem',
              color: c.textMute,
            }}
          >
            {subtitle && <span>{subtitle}</span>}
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 10px',
                borderRadius: '6px',
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
                fontSize: '0.82rem',
                fontWeight: 600,
                color: c.textSoft,
              }}
            >
              <Calendar size={13} style={{ color: c.primary }} />
              <span>{dateText}</span>
              <span style={{ opacity: 0.4 }}>•</span>
              <span>Live Time:</span>
              <strong style={{ color: c.text, fontVariantNumeric: 'tabular-nums' }}>{timeText}</strong>
            </Box>
          </Box>
        </Box>

        {/* Action Button */}
        {action !== undefined ? (
          action
        ) : (
          <Link
            to="/in"
            className="hjm-btn hjm-btn--primary"
            style={{ textDecoration: 'none' }}
          >
            <PlusCircle size={17} />
            <span>+ New Job Order</span>
          </Link>
        )}
      </Box>

      {/* KPI Cards Strip */}
      {stats.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              md: `repeat(${stats.length}, 1fr)`,
            },
            gap: '14px',
          }}
        >
          {stats.map((s, idx) => {
            const tone = s.tone || 'neutral'
            const t = toneColors(c, tone)
            const { icon: Icon } = statToneConfig[tone]

            return (
              <Box
                key={s.label + idx}
                sx={{
                  bgcolor: c.surface,
                  border: `1px solid ${c.border}`,
                  borderRadius: '10px',
                  padding: '16px 20px',
                  boxShadow: c.shadow,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <Box>
                  <Box
                    sx={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: c.textMute,
                      marginBottom: '4px',
                    }}
                  >
                    {s.label}
                  </Box>
                  <Box
                    sx={{
                      fontSize: { xs: '1.6rem', md: '1.85rem' },
                      fontWeight: 700,
                      lineHeight: 1.1,
                      color: c.text,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {s.value}
                  </Box>
                </Box>

                <Box
                  aria-hidden
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '8px',
                    bgcolor: t.bg,
                    color: t.fg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} />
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
