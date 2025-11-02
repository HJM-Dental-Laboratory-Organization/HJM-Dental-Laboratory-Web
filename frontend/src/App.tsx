import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import Layout from './components/Layout';
import DashboardDB from './components/DashboardDB';
import DashboardIn from './components/DashboardIn';
import DashboardOut from './components/DashboardOut';
import DashboardPrices from './components/DashboardPrices';
import DashboardDue from './components/DashboardDue';
import { ClientList } from './components/ClientList';
import { ClinicList } from './components/ClinicList';
import { JobOrderList } from './components/JobOrderList';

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
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DashboardDB />} />
          <Route path="in" element={<DashboardIn />} />
          <Route path="out" element={<DashboardOut />} />
          <Route path="prices" element={<DashboardPrices />} />
          <Route path="due" element={<DashboardDue />} />
          <Route path="statement" element={<div>Statement of Account (TODO)</div>} />
          <Route path="pickup" element={<div>Pick-up Monitoring (TODO)</div>} />
          <Route path="settings" element={<div>Settings (TODO)</div>} />
          <Route path="about" element={<div>About Us (TODO)</div>} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;
