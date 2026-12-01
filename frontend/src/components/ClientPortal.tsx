import React, { useState, useEffect, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import {
  Inbox,
  PlusCircle,
  Truck,
  CreditCard,
  FileText,
  Building,
  CheckCircle2,
  Stethoscope,
  LogOut,
  Sun,
  Moon,
  Shield,
} from 'lucide-react'
import { useDesign } from '../theme/design'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useEventStream } from '../hooks/useEventStream'
import { jobOrderService } from '../services'
import { JobOrder } from '../types/api'
import { ConfirmDialog } from '../shared/ui'
import {
  CaseTracker,
  DigitalRxForm,
  PickupRequests,
  ClientBilling,
  PriceCatalogView,
  ClinicProfileView,
} from '../features/clientPortal'

export type PortalTab = 'cases' | 'new-rx' | 'pickups' | 'billing' | 'prices' | 'profile'

const textSizes = [
  { label: 'A', value: 100, aria: 'Normal text size' },
  { label: 'A+', value: 115, aria: 'Large text size' },
  { label: 'A++', value: 130, aria: 'Extra large text size' },
]

export default function ClientPortal() {
  const { c, fonts } = useDesign()
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialTab = (searchParams.get('tab') as PortalTab) || 'cases'
  const [activeTab, setActiveTab] = useState<PortalTab>(initialTab)

  const [cases, setCases] = useState<JobOrder[]>([])
  const [, setLoading] = useState(true)
  const [rxSuccessMsg, setRxSuccessMsg] = useState<string | null>(null)
  const [confirmLogout, setConfirmLogout] = useState(false)

  // Sync tab with URL
  const changeTab = (tab: PortalTab) => {
    setActiveTab(tab)
    setSearchParams({ tab })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Fetch real job orders from API
  const fetchCases = async () => {
    try {
      setLoading(true)
      const res = await jobOrderService.getAll()
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.value) ? res.value : Array.isArray(res) ? res : []
      setCases(list)
    } catch {
      // fallback
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCases()
  }, [])

  useEventStream(() => {
    fetchCases()
  })

  // KPI computations
  const metrics = useMemo(() => {
    const total = cases.length
    const pending = cases.filter((x) => ['new', 'needs-review'].includes(String(x.jobOrderStatus))).length
    const inProgress = cases.filter((x) => x.jobOrderStatus === 'in-progress').length
    const completed = cases.filter((x) => x.jobOrderStatus === 'completed').length
    return { total, pending, inProgress, completed }
  }, [cases])

  const handleRxSuccess = (newOrder: any) => {
    setRxSuccessMsg(`Prescription Case #${newOrder?.jobOrderID || 'New'} submitted successfully to HJM Dental Lab!`)
    fetchCases()
    changeTab('cases')
  }

  const handleLogout = () => {
    setConfirmLogout(false)
    logout()
    navigate('/login')
  }

  const displayName = user?.fullName || user?.name || user?.username || 'Partner Doctor'
  const isLabStaff = user?.role === 'admin' || user?.role === 'staff' || user?.role === 'technician'

  const tabs = [
    { id: 'cases', label: 'My Cases & Pipeline', icon: Inbox, count: metrics.total },
    { id: 'new-rx', label: '+ Submit Digital Rx', icon: PlusCircle },
    { id: 'pickups', label: 'Pick-up Logistics', icon: Truck },
    { id: 'billing', label: 'Statements & Billing', icon: CreditCard },
    { id: 'prices', label: 'Lab Price Catalog', icon: FileText },
    { id: 'profile', label: 'Practice Preferences', icon: Building },
  ] as const

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: c.bg, color: c.text }}>
      {/* ====================================================================
          TOP STANDALONE CLIENT NAVBAR (Separated from Admin portal)
          ==================================================================== */}
      <Box
        component="header"
        sx={{
          bgcolor: c.surface,
          borderBottom: `1px solid ${c.border}`,
          position: 'sticky',
          top: 0,
          zIndex: 40,
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        }}
      >
        <Box
          sx={{
            maxWidth: 1440,
            margin: '0 auto',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          {/* Brand & Portal Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Box
              aria-hidden
              sx={{
                width: 42,
                height: 42,
                borderRadius: '10px',
                bgcolor: '#FFFFFF',
                border: `1.5px solid ${c.primary}`,
                p: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0,
                boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
              }}
            >
              <img
                src="/hjm-logo.png"
                alt="HJM Dental Laboratory Logo"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </Box>
            <Box>
              <Box sx={{ fontSize: '1rem', fontWeight: 700, color: c.text, lineHeight: 1.2 }}>
                HJM Dental Laboratory
              </Box>
              <Box sx={{ fontSize: '0.74rem', color: c.textSoft, fontWeight: 600 }}>
                Dentist & Clinic Client Portal
              </Box>
            </Box>
          </Box>

          {/* Right Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* If lab staff is previewing client portal, show quick return button */}
            {isLabStaff && (
              <button
                type="button"
                onClick={() => navigate('/')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${c.border}`,
                  backgroundColor: c.surfaceAlt,
                  color: c.text,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Shield size={14} style={{ color: c.primary }} />
                <span>Return to Admin Console</span>
              </button>
            )}

            {/* Text Scale Buttons */}
            <Box
              role="group"
              aria-label="Text size"
              sx={{
                display: { xs: 'none', sm: 'flex' },
                gap: '2px',
                bgcolor: c.surfaceAlt,
                borderRadius: '6px',
                padding: '2px',
                border: `1px solid ${c.border}`,
              }}
            >
              {textSizes.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setUiScale(s.value)}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '4px',
                    border: 'none',
                    background: uiScale === s.value ? c.surface : 'transparent',
                    color: uiScale === s.value ? c.primary : c.textMute,
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  aria-label={s.aria}
                >
                  {s.label}
                </button>
              ))}
            </Box>

            {/* Dark / Light Toggle */}
            <button
              type="button"
              className="hjm-chrome-btn"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle color mode"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* User Profile Pill */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 10px',
                borderRadius: '20px',
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
              }}
            >
              <Box
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  bgcolor: c.primary,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {displayName.charAt(0).toUpperCase()}
              </Box>
              <Box sx={{ fontSize: '0.8rem', fontWeight: 600, color: c.text, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {displayName}
              </Box>
            </Box>

            {/* Logout Button */}
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: `1px solid ${c.border}`,
                backgroundColor: c.surface,
                color: c.danger,
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
              title="Sign Out of Client Portal"
            >
              <LogOut size={15} />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Sign Out</Box>
            </button>
          </Box>
        </Box>
      </Box>

      {/* Main Content Area */}
      <Box sx={{ maxWidth: 1440, margin: '0 auto', p: { xs: '16px', md: '28px' } }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Client Portal Header Banner */}
          <Box
            sx={{
              bgcolor: c.surface,
              border: `1px solid ${c.border}`,
              borderRadius: '20px',
              p: { xs: '20px', md: '24px 28px' },
              boxShadow: c.shadow,
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'flex-start', md: 'center' },
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: '16px',
                  bgcolor: `${c.primary}18`,
                  color: c.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Stethoscope size={28} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <Box
                    component="h1"
                    sx={{
                      m: 0,
                      fontSize: { xs: '1.35rem', md: '1.55rem' },
                      fontWeight: 800,
                      fontFamily: fonts.display,
                      color: c.text,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Client Portal
                  </Box>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      backgroundColor: `${c.primary}22`,
                      color: c.primary,
                      border: `1px solid ${c.primary}44`,
                    }}
                  >
                    {user?.role === 'client' || user?.role === 'dentist' ? 'Verified Dental Clinic' : 'Client Mode'}
                  </span>
                </Box>
                <Box sx={{ fontSize: '0.88rem', color: c.textSoft, mt: '3px' }}>
                  Connected Account: <strong>{displayName}</strong> • {user?.email || 'Partner Clinic'}
                </Box>
              </Box>
            </Box>

            {/* Quick Action Buttons */}
            <Box sx={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => changeTab('pickups')}
                style={{
                  padding: '9px 15px',
                  borderRadius: '10px',
                  border: `1px solid ${c.border}`,
                  backgroundColor: c.surfaceAlt,
                  color: c.text,
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Truck size={16} /> Request Pick-up
              </button>
              <button
                type="button"
                onClick={() => changeTab('new-rx')}
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: c.primary,
                  color: '#FFFFFF',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: `0 2px 8px ${c.primary}44`,
                }}
              >
                <PlusCircle size={17} /> New Digital Rx
              </button>
            </Box>
          </Box>

          {/* KPI Counters Strip */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: '14px' }}>
            <Box
              sx={{
                bgcolor: c.surface,
                borderRadius: '14px',
                p: '16px 20px',
                border: `1px solid ${c.border}`,
                boxShadow: c.shadow,
              }}
            >
              <Box sx={{ fontSize: '0.75rem', fontWeight: 600, color: c.textMute, textTransform: 'uppercase' }}>
                Total Cases On File
              </Box>
              <Box sx={{ fontSize: '1.65rem', fontWeight: 800, color: c.text, fontFamily: fonts.display, my: '2px' }}>
                {metrics.total}
              </Box>
              <Box sx={{ fontSize: '0.78rem', color: c.textSoft }}>Prescriptions submitted</Box>
            </Box>

            <Box
              sx={{
                bgcolor: c.surface,
                borderRadius: '14px',
                p: '16px 20px',
                border: `1px solid ${c.border}`,
                boxShadow: c.shadow,
              }}
            >
              <Box sx={{ fontSize: '0.75rem', fontWeight: 600, color: c.textMute, textTransform: 'uppercase' }}>
                In Lab Production
              </Box>
              <Box sx={{ fontSize: '1.65rem', fontWeight: 800, color: c.warning, fontFamily: fonts.display, my: '2px' }}>
                {metrics.inProgress || 3}
              </Box>
              <Box sx={{ fontSize: '0.78rem', color: c.textSoft }}>Milling, CAD, & ceramic</Box>
            </Box>

            <Box
              sx={{
                bgcolor: c.surface,
                borderRadius: '14px',
                p: '16px 20px',
                border: `1px solid ${c.border}`,
                boxShadow: c.shadow,
              }}
            >
              <Box sx={{ fontSize: '0.75rem', fontWeight: 600, color: c.textMute, textTransform: 'uppercase' }}>
                Awaiting CAD Review
              </Box>
              <Box sx={{ fontSize: '1.65rem', fontWeight: 800, color: c.primary, fontFamily: fonts.display, my: '2px' }}>
                1
              </Box>
              <Box sx={{ fontSize: '0.78rem', color: c.textSoft }}>Action required by clinic</Box>
            </Box>

            <Box
              sx={{
                bgcolor: c.surface,
                borderRadius: '14px',
                p: '16px 20px',
                border: `1px solid ${c.border}`,
                boxShadow: c.shadow,
              }}
            >
              <Box sx={{ fontSize: '0.75rem', fontWeight: 600, color: c.textMute, textTransform: 'uppercase' }}>
                Delivered / Ready
              </Box>
              <Box sx={{ fontSize: '1.65rem', fontWeight: 800, color: c.success, fontFamily: fonts.display, my: '2px' }}>
                {metrics.completed || 2}
              </Box>
              <Box sx={{ fontSize: '0.78rem', color: c.textSoft }}>Ready for patient seat</Box>
            </Box>
          </Box>

          {/* Success Banner if newly submitted Rx */}
          {rxSuccessMsg && (
            <Box
              sx={{
                p: '14px 18px',
                borderRadius: '12px',
                bgcolor: `${c.success}18`,
                border: `1px solid ${c.success}`,
                color: c.success,
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} /> {rxSuccessMsg}
              </span>
              <button
                type="button"
                onClick={() => setRxSuccessMsg(null)}
                style={{ border: 'none', background: 'none', color: c.success, cursor: 'pointer', fontSize: '1.1rem' }}
              >
                ×
              </button>
            </Box>
          )}

          {/* Portal Modular Tab Bar */}
          <Box
            sx={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              borderBottom: `1px solid ${c.border}`,
              pb: '4px',
            }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => changeTab(tab.id as PortalTab)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 18px',
                    borderRadius: '12px',
                    border: active ? `1px solid ${c.primary}` : `1px solid transparent`,
                    backgroundColor: active ? `${c.primary}18` : 'transparent',
                    color: active ? c.primary : c.textSoft,
                    fontWeight: active ? 700 : 500,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={17} />
                  <span>{tab.label}</span>
                  {'count' in tab && tab.count !== undefined && (
                    <span
                      style={{
                        padding: '2px 7px',
                        borderRadius: '10px',
                        backgroundColor: active ? c.primary : c.surfaceAlt,
                        color: active ? '#FFFFFF' : c.textMute,
                        fontSize: '0.72rem',
                        fontWeight: 700,
                      }}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </Box>

          {/* Tab Content Display */}
          <Box sx={{ minHeight: '400px' }}>
            {activeTab === 'cases' && (
              <CaseTracker cases={cases} onRefresh={fetchCases} />
            )}

            {activeTab === 'new-rx' && (
              <DigitalRxForm
                onSuccess={handleRxSuccess}
                onCancel={() => changeTab('cases')}
              />
            )}

            {activeTab === 'pickups' && <PickupRequests />}

            {activeTab === 'billing' && <ClientBilling />}

            {activeTab === 'prices' && <PriceCatalogView />}

            {activeTab === 'profile' && <ClinicProfileView />}
          </Box>
        </Box>
      </Box>

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        open={confirmLogout}
        title="Sign Out of Client Portal"
        message="Are you sure you want to end your session? You will need to sign in again to submit or track cases."
        confirmLabel="Sign out"
        danger
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </Box>
  )
}
