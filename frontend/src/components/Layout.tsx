import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
  Button,
} from '@mui/material';
import {
  Menu as MenuIcon,
  People as PeopleIcon,
  LocalHospital as ClinicIcon,
  Assignment as JobOrderIcon,
  Dashboard as DashboardIcon,
} from '@mui/icons-material';

const drawerWidth = 240;

const navigationItems = [
  { text: 'Home', path: '/' },
  { text: 'In-Cases', path: '/in-cases' },
  { text: 'Out-Cases', path: '/out-cases' },
  { text: 'Price List', path: '/price-list' },
  { text: 'Due Date', path: '/due-date' },
  { text: 'Statement of Account', path: '/statement' },
  { text: 'Pick-up Monitoring', path: '/pickup' },
];
const systemItems = [
  { text: 'Settings', path: '/settings' },
  { text: 'About Us', path: '/about' },
];

export function Layout() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'grey.900' }}>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ bgcolor: 'primary.main', color: 'white', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>H</Box>
            HJM Clinic Dashboard
          </Box>
        </Typography>
      </Toolbar>
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ pl: 2, pt: 1, pb: 1, color: 'grey.400', fontSize: 12 }}>MAIN</Typography>
        <List>
          {navigationItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton selected={location.pathname === item.path} onClick={() => handleNavigation(item.path)} sx={{ borderRadius: 2, mb: 0.5 }}>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Typography sx={{ pl: 2, pt: 2, pb: 1, color: 'grey.400', fontSize: 12 }}>SYSTEM</Typography>
        <List>
          {systemItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton selected={location.pathname === item.path} onClick={() => handleNavigation(item.path)} sx={{ borderRadius: 2, mb: 0.5 }}>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Box sx={{ p: 2 }}>
          <Button variant="outlined" fullWidth sx={{ borderRadius: 2 }}>Toggle Light/Dark</Button>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'grey.950', color: 'grey.100' }}>
      <CssBaseline />
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: 'grey.900',
            color: 'grey.100',
          },
        }}
      >
        {drawer}
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: 'grey.950', minHeight: '100vh' }}>
        <Outlet />
      </Box>
    </Box>
  );
}