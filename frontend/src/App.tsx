import { Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import { ThemeProvider as CustomThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './shared/components/Navigation';
import Layout from './components/Layout';
import Login from './components/Login';
import Register from './components/Register';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import AdminRegister from './components/AdminRegister';
import AcceptInvite from './components/AcceptInvite';
import DashboardDB from './components/DashboardDB';
import DashboardIn from './components/DashboardIn';
import DashboardOut from './components/DashboardOut';
import DashboardPrices from './components/DashboardPrices';
import DashboardDue from './components/DashboardDue';
import PickupMonitoring from './components/PickupMonitoring';
import StatementOfAccount from './components/StatementOfAccount';
import ExternalData from './components/ExternalData';
import Settings from './components/Settings';
import About from './components/About';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    success: {
      main: '#2e7d32',
    },
    warning: {
      main: '#ed6c02',
    },
  },
});

function App() {
  return (
    <CustomThemeProvider>
      <AuthProvider>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin/invite" element={<AdminRegister />} />
            <Route path="/accept-invite" element={<AcceptInvite />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardDB />} />
              <Route path="in" element={<DashboardIn />} />
              <Route path="out" element={<DashboardOut />} />
              <Route path="prices" element={<DashboardPrices />} />
              <Route path="due" element={<DashboardDue />} />
              <Route path="statement" element={<StatementOfAccount />} />
              <Route path="pickup" element={<PickupMonitoring />} />
              <Route path="external" element={<ExternalData />} />
              <Route path="settings" element={<Settings />} />
              <Route path="about" element={<About />} />
            </Route>
          </Routes>
        </ThemeProvider>
      </AuthProvider>
    </CustomThemeProvider>
  );
}

export default App;
