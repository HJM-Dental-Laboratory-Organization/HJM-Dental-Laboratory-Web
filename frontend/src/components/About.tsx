import React from 'react'
import { Box } from '@mui/material'
import { ShieldCheck, Layers, Truck, CreditCard } from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { useDesign } from '../theme/design'

const CAPABILITIES = [
  {
    icon: Layers,
    title: 'Case Intake & Tracking',
    desc: 'Unified digital prescriptions, 4-step live production tracking, and printable A4 case work tickets.',
  },
  {
    icon: Truck,
    title: 'Pick-Up & Delivery Sign-Off',
    desc: 'Clinic messenger scheduling, rider dispatch alerts, and outbound delivery sign-off logs.',
  },
  {
    icon: CreditCard,
    title: 'Billing & Statements',
    desc: 'Per-clinic statement of account, multi-mode payment recording, and outstanding balance tracking.',
  },
  {
    icon: ShieldCheck,
    title: 'Resilient & Role-Scoped',
    desc: 'Separate Admin and Client portals with JWT auth, auto-saved drafts, and offline sync queue.',
  },
]

const About: React.FC = () => {
  const { c, fonts } = useDesign()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <DashboardHeader
        title="About HJM Dental Laboratory"
        subtitle="Laboratory Management Information System & Partner Clinic Portal"
      />

      {/* Brand & Overview Card */}
      <Box
        sx={{
          bgcolor: c.surface,
          border: `1px solid ${c.border}`,
          borderRadius: '16px',
          p: { xs: '20px', md: '28px' },
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          flexWrap: 'wrap',
        }}
      >
        <Box
          sx={{
            width: 84,
            height: 84,
            borderRadius: '16px',
            bgcolor: '#FFFFFF',
            border: `1px solid ${c.border}`,
            p: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <img
            src="/hjm-logo.png"
            alt="HJM Dental Laboratory"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </Box>

        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Box sx={{ fontSize: '1.35rem', fontWeight: 800, fontFamily: fonts.display, color: c.text }}>
            HJM Dental Laboratory MIS
          </Box>
          <Box sx={{ fontSize: '0.9rem', color: c.textSoft, mt: '6px', lineHeight: 1.6, maxWidth: 680 }}>
            Built to connect dental clinics and laboratory technicians—streamlining prescription
            intake, production monitoring, courier pick-ups, and clinic billing in one workspace.
          </Box>
        </Box>
      </Box>

      {/* Core Capabilities Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: '16px',
        }}
      >
        {CAPABILITIES.map((item) => {
          const Icon = item.icon
          return (
            <Box
              key={item.title}
              sx={{
                bgcolor: c.surface,
                border: `1px solid ${c.border}`,
                borderRadius: '14px',
                p: '18px 20px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: c.primarySoft,
                  color: c.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </Box>
              <Box>
                <Box sx={{ fontWeight: 700, fontSize: '0.96rem', color: c.text }}>
                  {item.title}
                </Box>
                <Box sx={{ fontSize: '0.84rem', color: c.textSoft, mt: '4px', lineHeight: 1.5 }}>
                  {item.desc}
                </Box>
              </Box>
            </Box>
          )
        })}
      </Box>

      {/* Footer Version Strip */}
      <Box
        sx={{
          px: '18px',
          py: '12px',
          borderRadius: '12px',
          bgcolor: c.surfaceAlt,
          border: `1px solid ${c.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '0.8rem',
          color: c.textMute,
        }}
      >
        <span>HJM Dental Laboratory Organization</span>
        <span>Version 1.0 • Local &amp; Cloud-Ready Build</span>
      </Box>
    </div>
  )
}

export default About
