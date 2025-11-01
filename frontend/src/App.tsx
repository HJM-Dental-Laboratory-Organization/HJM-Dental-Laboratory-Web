import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import { Layout } from './components/Layout';
import DashboardDB from './components/DashboardDB';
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
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardDB />} />
          <Route path="clients" element={<ClientList />} />
          <Route path="clinics" element={<ClinicList />} />
          <Route path="joborders" element={<JobOrderList />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;
