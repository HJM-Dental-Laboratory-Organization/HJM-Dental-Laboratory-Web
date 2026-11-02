import React, { useState, useEffect } from 'react'
import { Box } from '@mui/material'
import { CheckCircle2, Clock, XCircle, Layers, Info } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useDesign, toneColors, Tone } from '../../theme/design'

export interface StatItem {
  label: string
  value: string | number
  tone?: Tone
  /** @deprecated kept so older call sites compile; the palette now comes from `tone`. */
  color?: string
}

export interface DashboardHeaderProps {
  title?: string
  subtitle?: string
  stats?: StatItem[]
}

const statIcon: Record<Tone, React.ReactNode> = {
  primary: <Layers size={22} aria-hidden />,
  success: <CheckCircle2 size={22} aria-hidden />,
  warning: <Clock size={22} aria-hidden />,
  danger: <XCircle size={22} aria-hidden />,
  info: <Info size={22} aria-hidden />,
  neutral: <Info size={22} aria-hidden />,
}

/**
 * Page hero: friendly title, live clock and (optionally) headline numbers.
 * Used at the top of every main page so the user always knows where they are.
 */
export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  subtitle,
  stats = [],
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
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '28px' }}>
      <Box
        component="header"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
          padding: { xs: '24px', md: '30px 36px' },
          borderRadius: '24px',
          border: `1px solid ${c.border}`,
          boxShadow: c.shadow,
          background: `linear-gradient(120deg, ${c.surface} 35%, ${c.primarySoft} 150%)`,
        }}
      >
        <Box sx={{ minWidth: 0, flex: '1 1 360px' }}>
          <Box
            sx={{
              fontSize: '0.88rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: c.primary,
              marginBottom: '6px',
            }}
          >
            {dateText}
          </Box>
          <Box
            component="h1"
            sx={{
              m: 0,
              fontFamily: fonts.display,
              fontSize: { xs: '1.9rem', md: '2.4rem' },
              fontWeight: 700,
              lineHeight: 1.15,
              color: c.text,
            }}
          >
            {heading}
          </Box>
          {subtitle && (
            <Box sx={{ marginTop: '8px', fontSize: '1.08rem', color: c.textSoft, maxWidth: '62ch' }}>
              {subtitle}
            </Box>
          )}
        </Box>

        <Box
          sx={{
            textAlign: 'right',
            padding: '14px 22px',
            borderRadius: '18px',
            bgcolor: c.surface,
            border: `1px solid ${c.border}`,
          }}
        >
          <Box
            component="span"
            sx={{
              display: 'block',
              fontSize: '0.78rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: c.textMute,
            }}
          >
            Live Time
          </Box>
          <Box
            component="time"
            sx={{
              display: 'block',
              fontFamily: fonts.display,
              fontSize: '2.1rem',
              fontWeight: 700,
              color: c.text,
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1.2,
            }}
          >
            {timeText}
          </Box>
        </Box>
      </Box>

      {stats.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: `repeat(${Math.min(stats.length, 4)}, 1fr)`,
            },
            gap: '16px',
          }}
        >
          {stats.map((stat) => {
            const tone = stat.tone ?? 'primary'
            const t = toneColors(c, tone)
            return (
              <Box
                key={stat.label}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '20px 22px',
                  borderRadius: '20px',
                  bgcolor: c.surface,
                  border: `1px solid ${c.border}`,
                  boxShadow: c.shadow,
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 52,
                    height: 52,
                    flexShrink: 0,
                    borderRadius: '16px',
                    bgcolor: t.bg,
                    color: t.fg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {statIcon[tone]}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box
                    component="span"
                    sx={{
                      display: 'block',
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      color: c.textSoft,
                    }}
                  >
                    {stat.label}
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      display: 'block',
                      fontFamily: fonts.display,
                      fontSize: '2.2rem',
                      fontWeight: 700,
                      lineHeight: 1.1,
                      color: c.text,
                    }}
                  >
                    {stat.value}
                  </Box>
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
