import { useEffect, useMemo } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

import { ThemeProvider as CustomThemeProvider, useTheme } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { darkColors, lightColors, fonts, applyCssVars } from './theme/design'
import { ProtectedRoute } from './shared/components/Navigation'
import NetworkStatusToast from './shared/components/NetworkStatusToast'
import Layout from './components/Layout'
import Login from './components/Login'
import Register from './components/Register'
import ForgotPassword from './components/ForgotPassword'
import ResetPassword from './components/ResetPassword'
import AdminRegister from './components/AdminRegister'
import AcceptInvite from './components/AcceptInvite'
import DashboardDB from './components/DashboardDB'
import DashboardIn from './components/DashboardIn'
import DashboardNewCase from './components/DashboardNewCase'
import DashboardOut from './components/DashboardOut'
import DashboardPrices from './components/DashboardPrices'
import DashboardDue from './components/DashboardDue'
import PickupMonitoring from './components/PickupMonitoring'
import StatementOfAccount from './components/StatementOfAccount'
import ExternalData from './components/ExternalData'
import Settings from './components/Settings'
import About from './components/About'
import ClientPortal from './components/ClientPortal'
import LandingPage from './components/LandingPage'
import SysAdminPortal from './components/SysAdminPortal'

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
      </Routes>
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
