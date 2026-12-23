import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Container } from '@mui/material'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  LogIn,
  MapPin,
  Moon,
  Phone,
  Sun,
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

const PIPELINE_ROWS = [
  {
    step: '01',
    icon: ClipboardList,
    title: 'Digital Rx Intake',
    meta: 'Tooth chart, shade, & target due date',
    tag: 'Clinic Portal',
  },
  {
    step: '02',
    icon: CheckCircle2,
    title: 'Production & QC',
    meta: 'PFM, Zirconia, flexibles, & quality check',
    tag: 'Lab Bench',
  },
  {
    step: '03',
    icon: Truck,
    title: 'Pick-Up & Dispatch',
    meta: 'Courier assignment & Delivery Receipt (DR)',
    tag: 'Logistics',
  },
  {
    step: '04',
    icon: FileText,
    title: 'Statement of Account',
    meta: 'Consolidated clinic billing & payment ledger',
    tag: 'Billing',
  },
]

const CAPABILITIES = [
  {
    label: 'Fixed Prosthodontics',
    items: [
      'PFM-FPD & Tilite Crowns',
      'Zirconia & E-Max Restorations',
      'Plastic & Porcelain Jackets',
    ],
  },
  {
    label: 'Removable & Ortho',
    items: [
      'Flexible Dentures & Stayplates',
      'Hawley & Invisible Retainers',
      'Bite Planes & Pontic Repairs',
    ],
  },
  {
    label: 'Clinic Operations',
    items: [
      'Live SSE Case Status Alerts',
      'Courier Pick-Up Requests',
      'Printable A4 Case Reports & SOA',
    ],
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
        overflowX: 'hidden',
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
          position: 'sticky',
          top: 0,
          zIndex: 20,
          borderBottom: `1px solid ${c.border}`,
          bgcolor: c.surface,
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            py: { xs: 1.25, sm: 1.5 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: { xs: 1, sm: 2 },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, minWidth: 0 }}>
            <Box
              component="img"
              src="/hjm-logo.png"
              alt="HJM Dental Laboratory"
              sx={{
                width: { xs: 36, sm: 42 },
                height: { xs: 36, sm: 42 },
                flexShrink: 0,
                borderRadius: '10px',
                objectFit: 'contain',
                bgcolor: '#fff',
                p: 0.5,
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Box
                sx={{
                  fontFamily: fonts.display,
                  fontWeight: 800,
                  fontSize: { xs: '0.95rem', sm: '1rem' },
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                }}
              >
                <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                  HJM Dental
                </Box>
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  HJM Dental Laboratory
                </Box>
              </Box>
              <Box
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  fontSize: '0.78rem',
                  color: c.textMute,
                }}
              >
                Precision Prosthodontics &amp; Case MIS
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.25 }, flexShrink: 0 }}>
            <Box
              component="button"
              type="button"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => setDarkMode(!darkMode)}
              sx={{
                minWidth: 44,
                minHeight: 44,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '10px',
                border: `1px solid ${c.border}`,
                bgcolor: c.surfaceAlt,
                color: c.textSoft,
                cursor: 'pointer',
              }}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </Box>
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
                <Box sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                  <Button
                    variant="secondary"
                    size="md"
                    icon={<UserPlus size={16} aria-hidden />}
                    onClick={() => navigate('/register')}
                  >
                    Register
                  </Button>
                </Box>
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

      {/* Split Hero */}
      <Container maxWidth="lg" sx={{ py: { xs: 3.5, md: 8 }, px: { xs: 2, sm: 3 }, flex: 1 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
            gap: { xs: 3.5, md: 6 },
            alignItems: 'center',
            mb: { xs: 5, md: 8 },
          }}
        >
          {/* Left Copy & CTA */}
          <Box>
            <Box
              sx={{
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: c.primary,
                mb: 1.25,
              }}
            >
              Pasay City • Partner Clinic &amp; Lab Portal
            </Box>

            <Box
              component="h1"
              sx={{
                m: 0,
                fontFamily: fonts.display,
                fontSize: { xs: '1.7rem', sm: '2.25rem', md: '2.75rem' },
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: '-0.025em',
                color: c.text,
                mb: 1.75,
              }}
            >
              Digital case tracking from clinic impression to final delivery.
            </Box>

            <Box
              component="p"
              sx={{
                m: 0,
                fontSize: { xs: '0.95rem', sm: '1.02rem' },
                lineHeight: 1.6,
                color: c.textSoft,
                mb: { xs: 2.5, sm: 3.5 },
                maxWidth: 540,
              }}
            >
              Submit digital prescriptions, monitor bench turnaround and due
              dates, schedule courier pick-ups, and review Statements of Account
              in one unified workspace.
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'auto auto' },
                justifyContent: { sm: 'start' },
                gap: 1.25,
              }}
            >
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
                    Register Clinic
                  </Button>
                </>
              )}
            </Box>
          </Box>

          {/* Right Case Lifecycle Ledger */}
          <Box
            sx={{
              bgcolor: c.surface,
              border: `1px solid ${c.border}`,
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: c.shadow,
            }}
          >
            <Box
              sx={{
                px: 2.5,
                py: 1.75,
                bgcolor: c.surfaceAlt,
                borderBottom: `1px solid ${c.border}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  fontSize: '0.9rem',
                }}
              >
                Job Order Workflow
              </Box>
              <Box
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: c.primary,
                }}
              >
                4-Stage Pipeline
              </Box>
            </Box>

            <Box>
              {PIPELINE_ROWS.map((row, idx) => {
                const Icon = row.icon
                return (
                  <Box
                    key={row.step}
                    sx={{
                      px: 2.5,
                      py: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.75,
                      borderBottom:
                        idx < PIPELINE_ROWS.length - 1
                          ? `1px solid ${c.border}`
                          : 'none',
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '10px',
                        bgcolor: c.primarySoft,
                        color: c.primary,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={17} aria-hidden />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.92rem',
                          color: c.text,
                        }}
                      >
                        {row.step}. {row.title}
                      </Box>
                      <Box sx={{ fontSize: '0.82rem', color: c.textSoft }}>
                        {row.meta}
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: { xs: 'none', sm: 'block' },
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: c.textMute,
                        bgcolor: c.surfaceAlt,
                        border: `1px solid ${c.border}`,
                        px: 1.1,
                        py: 0.4,
                        borderRadius: '6px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {row.tag}
                    </Box>
                  </Box>
                )
              })}
            </Box>
          </Box>
        </Box>

        {/* Specialties & Operations */}
        <Box
          sx={{
            pt: 5,
            borderTop: `1px solid ${c.border}`,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {CAPABILITIES.map((group) => (
            <Box
              key={group.label}
              sx={{
                bgcolor: c.surface,
                border: `1px solid ${c.border}`,
                borderRadius: '14px',
                p: 2.5,
              }}
            >
              <Box
                sx={{
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: c.text,
                  mb: 1.25,
                }}
              >
                {group.label}
              </Box>
              <Box
                component="ul"
                sx={{
                  m: 0,
                  pl: 2.25,
                  color: c.textSoft,
                  fontSize: '0.88rem',
                  lineHeight: 1.8,
                }}
              >
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          borderTop: `1px solid ${c.border}`,
          bgcolor: c.surface,
          py: 2.5,
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            fontSize: '0.82rem',
            color: c.textMute,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <MapPin size={14} aria-hidden />
            <span>
              HJM Dental Laboratory Co. Inc. • 521 Int. Inocencio St., Pasay
              City
            </span>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Phone size={14} aria-hidden />
            <span>844-45-09 / 889-10-99 • 0919-321-9329</span>
          </Box>
        </Container>
      </Box>
    </Box>
  )
}

export default LandingPage
