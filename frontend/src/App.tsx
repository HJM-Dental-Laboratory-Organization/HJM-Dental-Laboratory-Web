import { Suspense, lazy, useEffect, useMemo } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Box } from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

import { ThemeProvider as CustomThemeProvider, useTheme } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { darkColors, lightColors, fonts, applyCssVars } from './theme/design'
import { ProtectedRoute } from './shared/components/Navigation'
import NetworkStatusToast from './shared/components/NetworkStatusToast'
import LandingPage from './components/LandingPage'
import Login from './components/Login'

const Layout = lazy(() => import('./components/Layout'))
const Register = lazy(() => import('./components/Register'))
const ForgotPassword = lazy(() => import('./components/ForgotPassword'))
const ResetPassword = lazy(() => import('./components/ResetPassword'))
const AdminRegister = lazy(() => import('./components/AdminRegister'))
const AcceptInvite = lazy(() => import('./components/AcceptInvite'))
const DashboardDB = lazy(() => import('./components/DashboardDB'))
const DashboardIn = lazy(() => import('./components/DashboardIn'))
const DashboardNewCase = lazy(() => import('./components/DashboardNewCase'))
const DashboardOut = lazy(() => import('./components/DashboardOut'))
const DashboardPrices = lazy(() => import('./components/DashboardPrices'))
const DashboardDue = lazy(() => import('./components/DashboardDue'))
const PickupMonitoring = lazy(() => import('./components/PickupMonitoring'))
const StatementOfAccount = lazy(() => import('./components/StatementOfAccount'))
const ExternalData = lazy(() => import('./components/ExternalData'))
const Settings = lazy(() => import('./components/Settings'))
const About = lazy(() => import('./components/About'))
const ClientPortal = lazy(() => import('./components/ClientPortal'))
const SysAdminPortal = lazy(() => import('./components/SysAdminPortal'))
const NotFound = lazy(() => import('./components/NotFound'))

const RouteFallback = () => (
  <Box
    role="status"
    aria-label="Loading"
    sx={{
      minHeight: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1.5,
      '@keyframes hjmToothSpin': {
        '0%': { transform: 'rotate(0deg)' },
        '100%': { transform: 'rotate(360deg)' },
      },
      '@keyframes hjmToothPulse': {
        '0%, 100%': { transform: 'scale(1)', opacity: 0.95 },
        '50%': { transform: 'scale(0.92)', opacity: 0.65 },
      },
    }}
  >
    <Box
      sx={{
        position: 'relative',
        width: 56,
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '2.5px solid',
          borderColor: 'divider',
          borderTopColor: 'primary.main',
          animation: 'hjmToothSpin 0.9s linear infinite',
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      />
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        style={{
          color: '#0284C7',
          animation: 'hjmToothPulse 1.4s ease-in-out infinite',
        }}
      >
        <path d="M7 3C4.8 3 3 4.9 3 7.4c0 2.2.9 3.9 1.5 5.6.7 2 1 4.5 1.8 6.8.3.8 1 1.2 1.7 1.2.9 0 1.4-.7 1.8-2l.8-2.6c.3-.9.8-1.4 1.4-1.4s1.1.5 1.4 1.4l.8 2.6c.4 1.3.9 2 1.8 2 .7 0 1.4-.4 1.7-1.2.8-2.3 1.1-4.8 1.8-6.8.6-1.7 1.5-3.4 1.5-5.6C21 4.9 19.2 3 17 3c-1.8 0-3.2.8-5 .8S8.8 3 7 3Z" />
      </svg>
    </Box>
  </Box>
)

/** Builds the MUI theme from the same tokens the rest of the UI uses. */
function ThemedApp() {
  const { darkMode } = useTheme()
  const c = darkMode ? darkColors : lightColors

  useEffect(() => {
    applyCssVars(c)
  }, [c])

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? 'dark' : 'light',
          primary: { main: c.primary, contrastText: c.onPrimary },
          error: { main: c.danger },
          success: { main: c.success },
          warning: { main: c.warning },
          info: { main: c.info },
          background: { default: c.bg, paper: c.surface },
          text: { primary: c.text, secondary: c.textSoft },
          divider: c.border,
        },
        shape: { borderRadius: 14 },
        typography: {
          fontFamily: fonts.body,
          button: { textTransform: 'none', fontWeight: 700 },
        },
      }),
    [darkMode, c],
  )

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NetworkStatusToast />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/accept-invite" element={<AcceptInvite />} />

        {/* Dedicated System Administrator Console (Users, Roles, Audit, Health) */}
        <Route
          path="/system"
          element={
            <ProtectedRoute>
              <SysAdminPortal />
            </ProtectedRoute>
          }
        />

        {/* Dedicated Standalone Client / Dentist Portal */}
        <Route
          path="/portal"
          element={
            <ProtectedRoute>
              <ClientPortal />
            </ProtectedRoute>
          }
        />

        {/* Dedicated Admin / Laboratory Management System */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardDB />} />
          <Route path="in" element={<DashboardIn />} />
          <Route path="in/new" element={<DashboardNewCase />} />
          <Route path="out" element={<DashboardOut />} />
          <Route path="prices" element={<DashboardPrices />} />
          <Route path="due" element={<DashboardDue />} />
          <Route path="statement" element={<StatementOfAccount />} />
          <Route path="pickup" element={<PickupMonitoring />} />
          <Route path="external" element={<ExternalData />} />
          <Route path="settings" element={<Settings />} />
          <Route path="about" element={<About />} />
          <Route path="invite" element={<AdminRegister />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </ThemeProvider>
  )
}

function App() {
  return (
    <CustomThemeProvider>
      <AuthProvider>
        <ThemedApp />
      </AuthProvider>
    </CustomThemeProvider>
  )
}

export default App
