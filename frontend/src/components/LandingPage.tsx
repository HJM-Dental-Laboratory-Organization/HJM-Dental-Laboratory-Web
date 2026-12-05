import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Container } from '@mui/material'
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  LogIn,
  ShieldCheck,
  Truck,
  UserPlus,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useDesign } from '../theme/design'
import { Button } from '../shared/ui'

const ROLE_HOME: Record<string, string> = {
  sysadmin: '/system',
  client: '/portal',
  dentist: '/portal',
}

const WORKFLOW_STEPS = [
  {
    icon: ClipboardList,
    title: '1. Digital Rx & Intake',
    desc: 'Partner clinics submit prescriptions online with shade, units, and target due dates.',
  },
  {
    icon: CheckCircle2,
    title: '2. Lab Bench & QC',
    desc: 'Technicians track CAD/CAM milling, ceramic layering, and quality inspection milestones.',
  },
  {
    icon: Truck,
    title: '3. Dispatch & Sign-Off',
    desc: 'Coordinate impression pick-ups, courier assignment, and clinic delivery sign-offs.',
  },
  {
    icon: CalendarClock,
    title: '4. Live Turnaround',
    desc: 'Real-time status updates, overdue alerts, and statement of account tracking.',
  },
]

const LandingPage: React.FC = () => {
  const { c, fonts } = useDesign()
  const { darkMode, setDarkMode } = useTheme()
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  const workspacePath =
    ROLE_HOME[String(user?.role || '').toLowerCase()] || '/admin'

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: c.bg,
        color: c.text,
        fontFamily: fonts.body,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Navigation */}
      <Box
        component="header"
        sx={{
          borderBottom: `1px solid ${c.border}`,
          bgcolor: c.surface,
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              component="img"
              src="/hjm-logo.png"
              alt="HJM Dental Laboratory"
              sx={{
                width: 44,
                height: 44,
                borderRadius: '12px',
                objectFit: 'contain',
                bgcolor: '#fff',
                p: 0.5,
                border: `1px solid ${c.border}`,
              }}
            />
            <Box>
              <Box
                sx={{
                  fontFamily: fonts.display,
                  fontWeight: 800,
                  fontSize: '1.05rem',
                  lineHeight: 1.2,
                }}
              >
                HJM Dental Laboratory
              </Box>
              <Box sx={{ fontSize: '0.8rem', color: c.textMute }}>
                Precision Prosthodontics &amp; Case Management
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Button variant="secondary" size="md" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? 'Light' : 'Dark'}
            </Button>
            {isAuthenticated ? (
              <Button
                variant="primary"
                size="md"
                icon={<ArrowRight size={16} aria-hidden />}
                onClick={() => navigate(workspacePath)}
              >
                Open Workspace
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="md"
                  icon={<UserPlus size={16} aria-hidden />}
                  onClick={() => navigate('/register')}
                >
                  Register
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  icon={<LogIn size={16} aria-hidden />}
                  onClick={() => navigate('/login')}
                >
                  Sign In
                </Button>
              </>
            )}
          </Box>
        </Container>
      </Box>

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 }, flex: 1 }}>
        <Box
          sx={{
            maxWidth: 740,
            mb: { xs: 5, md: 7 },
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 1.5,
              py: 0.6,
              borderRadius: '999px',
              bgcolor: c.primarySoft,
              color: c.primary,
              fontSize: '0.82rem',
              fontWeight: 700,
              mb: 2.5,
            }}
          >
            <ShieldCheck size={15} aria-hidden />
            Digital Laboratory &amp; Clinic Portal
          </Box>

          <Box
            component="h1"
            sx={{
              m: 0,
              fontFamily: fonts.display,
              fontSize: { xs: '2rem', md: '2.9rem' },
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              color: c.text,
              mb: 2,
            }}
          >
            Streamlined dental case tracking from clinic impression to final delivery.
          </Box>

          <Box
            component="p"
            sx={{
              m: 0,
              fontSize: '1.08rem',
              lineHeight: 1.6,
              color: c.textSoft,
              mb: 3.5,
              maxWidth: 620,
            }}
          >
            Built for partner dental clinics, laboratory technicians, and operations staff.
            Submit prescriptions, monitor due dates, and coordinate courier pick-ups in one system.
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            {isAuthenticated ? (
              <Button
                variant="primary"
                size="lg"
                icon={<ArrowRight size={18} aria-hidden />}
                onClick={() => navigate(workspacePath)}
              >
                Continue to Workspace
              </Button>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  icon={<LogIn size={18} aria-hidden />}
                  onClick={() => navigate('/login')}
                >
                  Sign In to Portal
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  icon={<UserPlus size={18} aria-hidden />}
                  onClick={() => navigate('/register')}
                >
                  Accept Invitation
                </Button>
              </>
            )}
          </Box>
        </Box>

        {/* 4-Step Workflow Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: '1fr 1fr',
              md: 'repeat(4, 1fr)',
            },
            gap: 2.25,
          }}
        >
          {WORKFLOW_STEPS.map((step) => {
            const Icon = step.icon
            return (
              <Box
                key={step.title}
                sx={{
                  bgcolor: c.surface,
                  border: `1px solid ${c.border}`,
                  borderRadius: '16px',
                  p: 2.75,
                  boxShadow: c.shadow,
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
                    mb: 1.75,
                  }}
                >
                  <Icon size={20} aria-hidden />
                </Box>
                <Box
                  sx={{
                    fontFamily: fonts.display,
                    fontWeight: 700,
                    fontSize: '1rem',
                    color: c.text,
                    mb: 0.75,
                  }}
                >
                  {step.title}
                </Box>
                <Box
                  sx={{
                    fontSize: '0.9rem',
                    lineHeight: 1.55,
                    color: c.textSoft,
                  }}
                >
                  {step.desc}
                </Box>
              </Box>
            )
          })}
        </Box>
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          borderTop: `1px solid ${c.border}`,
          bgcolor: c.surface,
          py: 2.5,
          textAlign: 'center',
          fontSize: '0.84rem',
          color: c.textMute,
        }}
      >
        &copy; {new Date().getFullYear()} HJM Dental Laboratory Management Information System
      </Box>
    </Box>
  )
}

export default LandingPage
