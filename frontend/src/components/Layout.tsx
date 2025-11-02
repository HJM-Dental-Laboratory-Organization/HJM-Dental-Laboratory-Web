import React, { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Box, Drawer, Toolbar, Typography, List, ListItem, ListItemButton, ListItemText, Button, CssBaseline, IconButton, Avatar, useMediaQuery, useTheme } from "@mui/material";
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';

const drawerWidth = 260;

const navigationItems = [
  { text: "Home", path: "/" },
  { text: "In-Cases", path: "/in" },
  { text: "Out-Cases", path: "/out" },
  { text: "Price List", path: "/prices" },
  { text: "Due Date", path: "/due" },
  { text: "Statement of Account", path: "/statement" },
  { text: "Pick-up Monitoring", path: "/pickup" },
];

const systemItems = [
  { text: "Settings", path: "/settings" },
  { text: "About Us", path: "/about" },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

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
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: darkMode ? '#171a21' : '#fff' }}>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ bgcolor: '#2f7dff', color: 'white', borderRadius: '10px', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 18 }}>H</Box>
            HJM Clinic Dashboard
          </Box>
        </Typography>
      </Toolbar>
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ pl: 2, pt: 1, pb: 1, color: '#a8b0bd', fontSize: 12 }}>MAIN</Typography>
        <List>
          {navigationItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton selected={location.pathname === item.path} onClick={() => handleNavigation(item.path)} sx={{ borderRadius: 2, mb: 0.5 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#2f7dff', opacity: 0.9, mr: 1 }} />
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Typography sx={{ pl: 2, pt: 2, pb: 1, color: '#a8b0bd', fontSize: 12 }}>SYSTEM</Typography>
        <List>
          {systemItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton selected={location.pathname === item.path} onClick={() => handleNavigation(item.path)} sx={{ borderRadius: 2, mb: 0.5 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#2f7dff', opacity: 0.9, mr: 1 }} />
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Box sx={{ p: 2 }}>
          <Button variant="outlined" fullWidth sx={{ borderRadius: 2 }} onClick={() => setDarkMode(!darkMode)} startIcon={darkMode ? <Brightness7Icon /> : <Brightness4Icon />}>Toggle Light/Dark</Button>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: darkMode ? '#0f1115' : '#f6f7fb', color: darkMode ? '#e7ecf3' : '#101319' }}>
      <CssBaseline />
      <Drawer
        variant='permanent'
        open={true}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: darkMode ? '#171a21' : '#fff',
            color: darkMode ? '#e7ecf3' : '#101319',
          },
        }}
      >
        {drawer}
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 0, bgcolor: darkMode ? '#0f1115' : '#f6f7fb', minHeight: '100vh' }}>
        <Outlet />
      </Box>
    </Box>
  );
}