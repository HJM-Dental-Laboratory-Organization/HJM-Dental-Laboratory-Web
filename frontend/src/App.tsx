import { Suspense, lazy, useEffect, useMemo } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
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
    sx={{
      minHeight: '50vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <CircularProgress size={32} />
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
