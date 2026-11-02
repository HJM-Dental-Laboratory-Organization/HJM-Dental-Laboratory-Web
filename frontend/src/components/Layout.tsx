import React, { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Box, Tooltip, IconButton } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import GlobalSearch from './GlobalSearch'
import {
  Home,
  Inbox,
  Send,
  FileText,
  Calendar,
  BarChart3,
  CheckSquare,
  Database,
  Settings,
  Info,
  UserPlus,
  LogOut,
  Sun,
  Moon,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

const drawerWidth = 280

const navigationItems = [
  { text: 'Home', path: '/', icon: Home, description: 'Lab Overview & Stats' },
  { text: 'In-Cases', path: '/in', icon: Inbox, description: 'Case Intake & Job Orders' },
  { text: 'Out-Cases', path: '/out', icon: Send, description: 'Client & Dentist Directory' },
  { text: 'Price List', path: '/prices', icon: FileText, description: 'Product Catalog & Pricing' },
  { text: 'Due Date', path: '/due', icon: Calendar, description: 'Case Due Date Tracking' },
  { text: 'Statement of Account', path: '/statement', icon: BarChart3, description: 'Invoices & Billing' },
  { text: 'Pick-up Monitoring', path: '/pickup', icon: CheckSquare, description: 'Courier & Pickup Log' },
  { text: 'Dentists', path: '/external', icon: Database, description: 'External Clinic Database' },
]

const systemItems = [
  { text: 'Settings', path: '/settings', icon: Settings, description: 'Preferences & System Config' },
  { text: 'About Us', path: '/about', icon: Info, description: 'Lab Profile & Information' },
]

const adminItems = [
  { text: 'Invite Users', path: '/admin/invite', icon: UserPlus, description: 'User Access Management' },
]

const pageTitle: Record<string, string> = {
  '/': 'Home Dashboard',
  '/in': 'In-Cases',
  '/out': 'Out-Cases',
  '/prices': 'Price List',
  '/due': 'Due Date Monitoring',
  '/statement': 'Statement of Account',
  '/pickup': 'Pick-up Monitoring',
  '/external': 'Dentists',
  '/settings': 'Settings',
  '/about': 'About Us',
  '/admin/invite': 'Invite Users',
}

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { user, logout } = useAuth()
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications] = useState([
    { id: 1, message: 'New case order assigned (Dr. John Doe)', time: '5m ago' },
    { id: 2, message: 'Payment confirmed for Clinic #102', time: '1h ago' },
    { id: 3, message: 'Courier pickup scheduled for 3:00 PM', time: '2h ago' },
  ])

  const u = user as any
  const displayName =
    u?.name ||
    u?.fullName ||
    (u?.firstName && u?.lastName ? `${u.firstName} ${u.lastName}` : '') ||
    u?.username ||
    (u?.email ? u.email.split('@')[0] : 'Administrator')

  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((w: string) => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'AD'

  const handleNavigation = (path: string) => {
    navigate(path)
  }

  const handleThemeToggle = () => {
    setDarkMode(!darkMode)
  }

  const handleScaleChange = (newScale: number) => {
    setUiScale(newScale)
  }

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to sign out of the system?')) {
      logout()
      navigate('/login')
    }
  }

  const bgColor = darkMode ? '#0b0f19' : '#f8fafc'
  const panelColor = darkMode ? '#131b2e' : '#ffffff'
  const textColor = darkMode ? '#ffffff' : '#0f172a'
  const borderColor = darkMode ? '#334155' : '#cbd5e1'
  const mutedColor = darkMode ? '#94a3b8' : '#475569'

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `${drawerWidth}px 1fr`,
        gridTemplateRows: 'auto 1fr',
        gridTemplateAreas: '"sidebar topbar" "sidebar main"',
        minHeight: '100dvh',
        bgcolor: bgColor,
        color: textColor,
      }}
    >
      {/* Sidebar */}
      <Box
        component="aside"
        sx={{
          gridArea: 'sidebar',
          bgcolor: panelColor,
          borderRight: `2px solid ${borderColor}`,
          padding: '20px 14px',
          position: 'sticky',
          top: 0,
          height: '100dvh',
          overflowY: 'auto',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 20,
        }}
      >
        {/* Brand / Logo */}
        <Box
          onClick={() => navigate('/')}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            padding: '12px 14px',
            marginBottom: '20px',
            borderRadius: '12px',
            cursor: 'pointer',
            bgcolor: darkMode ? '#0b0f19' : '#f1f5f9',
            border: `2px solid ${borderColor}`,
            transition: 'all 0.2s',
            '&:hover': {
              borderColor: '#3b82f6',
            },
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              bgcolor: '#2563eb',
              borderRadius: '10px',
              color: '#fff',
              fontWeight: 800,
              fontSize: '20px',
            }}
          >
            HJM
          </Box>
          <Box>
            <Box sx={{ fontSize: '16px', fontWeight: 800, color: textColor, lineHeight: 1.2 }}>
              HJM Dental Lab
            </Box>
            <Box sx={{ fontSize: '12px', color: mutedColor, fontWeight: 600 }}>
              Management System
            </Box>
          </Box>
        </Box>

        {/* Navigation Groups */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Main Navigation */}
          <Box>
            <Box
              sx={{
                padding: '6px 14px',
                marginBottom: '8px',
                color: mutedColor,
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              MAIN MENU
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {navigationItems.map((item) => {
                const isActive = location.pathname === item.path
                const IconComponent = item.icon
                return (
                  <Box
                    key={item.text}
                    onClick={() => handleNavigation(item.path)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handleNavigation(item.path)
                    }}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      bgcolor: isActive ? '#2563eb' : 'transparent',
                      color: isActive ? '#ffffff' : textColor,
                      fontSize: '16px',
                      fontWeight: isActive ? 700 : 500,
                      border: isActive ? '2px solid #38bdf8' : '2px solid transparent',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: isActive ? '#2563eb' : darkMode ? '#1e293b' : '#f1f5f9',
                        borderColor: isActive ? '#38bdf8' : borderColor,
                      },
                    }}
                  >
                    <IconComponent
                      size={22}
                      strokeWidth={isActive ? 2.5 : 2}
                      style={{
                        flexShrink: 0,
                        color: isActive ? '#ffffff' : '#3b82f6',
                      }}
                    />
                    <span style={{ lineHeight: '1.4' }}>{item.text}</span>
                  </Box>
                )
              })}
            </Box>
          </Box>

          {/* System Navigation */}
          <Box>
            <Box
              sx={{
                padding: '6px 14px',
                marginBottom: '8px',
                color: mutedColor,
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              SYSTEM
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {systemItems.map((item) => {
                const isActive = location.pathname === item.path
                const IconComponent = item.icon
                return (
                  <Box
                    key={item.text}
                    onClick={() => handleNavigation(item.path)}
                    role="button"
                    tabIndex={0}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      bgcolor: isActive ? '#2563eb' : 'transparent',
                      color: isActive ? '#ffffff' : textColor,
                      fontSize: '16px',
                      fontWeight: isActive ? 700 : 500,
                      border: isActive ? '2px solid #38bdf8' : '2px solid transparent',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: isActive ? '#2563eb' : darkMode ? '#1e293b' : '#f1f5f9',
                        borderColor: isActive ? '#38bdf8' : borderColor,
                      },
                    }}
                  >
                    <IconComponent
                      size={22}
                      strokeWidth={isActive ? 2.5 : 2}
                      style={{
                        flexShrink: 0,
                        color: isActive ? '#ffffff' : '#3b82f6',
                      }}
                    />
                    <span style={{ lineHeight: '1.4' }}>{item.text}</span>
                  </Box>
                )
              })}
            </Box>
          </Box>

          {/* Admin Navigation (if role === admin) */}
          {user?.role === 'admin' && (
            <Box>
              <Box
                sx={{
                  padding: '6px 14px',
                  marginBottom: '8px',
                  color: mutedColor,
                  fontSize: '12px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                }}
              >
                ADMINISTRATOR
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {adminItems.map((item) => {
                  const isActive = location.pathname === item.path
                  const IconComponent = item.icon
                  return (
                    <Box
                      key={item.text}
                      onClick={() => handleNavigation(item.path)}
                      role="button"
                      tabIndex={0}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        bgcolor: isActive ? '#2563eb' : 'transparent',
                        color: isActive ? '#ffffff' : textColor,
                        fontSize: '16px',
                        fontWeight: isActive ? 700 : 500,
                        border: isActive ? '2px solid #38bdf8' : '2px solid transparent',
                        transition: 'all 0.15s ease',
                        '&:hover': {
                          bgcolor: isActive ? '#2563eb' : darkMode ? '#1e293b' : '#f1f5f9',
                          borderColor: isActive ? '#38bdf8' : borderColor,
                        },
                      }}
                    >
                      <IconComponent
                        size={22}
                        strokeWidth={isActive ? 2.5 : 2}
                        style={{
                          flexShrink: 0,
                          color: isActive ? '#ffffff' : '#3b82f6',
                        }}
                      />
                      <span style={{ lineHeight: '1.4' }}>{item.text}</span>
                    </Box>
                  )
                })}
              </Box>
            </Box>
          )}
        </Box>

        {/* Accessibility & Theme Controls at Sidebar Bottom */}
        <Box
          sx={{
            borderTop: `2px solid ${borderColor}`,
            paddingTop: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {/* Quick Theme Switcher Button */}
          <button
            onClick={handleThemeToggle}
            className="btn-large"
            style={{
              width: '100%',
              minHeight: '44px',
              padding: '10px 14px',
              borderRadius: '10px',
              border: `2px solid ${borderColor}`,
              background: darkMode ? '#1e293b' : '#f1f5f9',
              color: textColor,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              fontSize: '14px',
              fontWeight: 700,
            }}
          >
            {darkMode ? <Sun size={18} color="#fbbf24" /> : <Moon size={18} color="#2563eb" />}
            <span>{darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
          </button>
        </Box>
      </Box>

      {/* Topbar */}
      <Box
        component="header"
        sx={{
          gridArea: 'topbar',
          bgcolor: panelColor,
          borderBottom: `2px solid ${borderColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 24px',
          position: 'sticky',
          top: 0,
          zIndex: 15,
          boxSizing: 'border-box',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Breadcrumb / Page Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Box>
            <Box sx={{ fontSize: '12px', fontWeight: 700, color: mutedColor, textTransform: 'uppercase' }}>
              HJM Laboratory
            </Box>
            <Box sx={{ fontWeight: 800, fontSize: '20px', color: textColor, lineHeight: 1.2 }}>
              {pageTitle[location.pathname] || 'Dashboard'}
            </Box>
          </Box>

          <GlobalSearch
            darkMode={darkMode}
            borderColor={borderColor}
            textColor={textColor}
            mutedColor={mutedColor}
            panelColor={panelColor}
          />
        </Box>

        {/* Right: Elderly Zoom Tool + Notifications + User & Logout */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Text Size Magnification Controls for Elderly Users */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              bgcolor: darkMode ? '#0b0f19' : '#f1f5f9',
              border: `2px solid ${borderColor}`,
              borderRadius: '10px',
              padding: '4px 8px',
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 800, color: mutedColor, marginRight: '4px' }}>
              Text:
            </span>
            <Tooltip title="Normal Text Size (100%)">
              <button
                onClick={() => handleScaleChange(100)}
                style={{
                  border: 'none',
                  background: uiScale === 100 ? '#2563eb' : 'transparent',
                  color: uiScale === 100 ? '#fff' : textColor,
                  fontWeight: 700,
                  fontSize: '13px',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                }}
              >
                A
              </button>
            </Tooltip>
            <Tooltip title="Large Text Size (115%)">
              <button
                onClick={() => handleScaleChange(115)}
                style={{
                  border: 'none',
                  background: uiScale === 115 ? '#2563eb' : 'transparent',
                  color: uiScale === 115 ? '#fff' : textColor,
                  fontWeight: 800,
                  fontSize: '15px',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                }}
              >
                A+
              </button>
            </Tooltip>
            <Tooltip title="Extra Large Text Size (130%)">
              <button
                onClick={() => handleScaleChange(130)}
                style={{
                  border: 'none',
                  background: uiScale === 130 ? '#2563eb' : 'transparent',
                  color: uiScale === 130 ? '#fff' : textColor,
                  fontWeight: 900,
                  fontSize: '17px',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                }}
              >
                A++
              </button>
            </Tooltip>
          </Box>

          {/* Notifications Bell */}
          <Box sx={{ position: 'relative' }}>
            <Tooltip title="Notifications">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                style={{
                  border: `2px solid ${borderColor}`,
                  background: darkMode ? '#1e293b' : '#f8fafc',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  color: textColor,
                  fontSize: '16px',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                🔔
                {notifications.length > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      background: '#ef4444',
                      color: 'white',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 800,
                    }}
                  >
                    {notifications.length}
                  </span>
                )}
              </button>
            </Tooltip>

            {showNotifications && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  bgcolor: panelColor,
                  border: `2px solid ${borderColor}`,
                  borderRadius: '12px',
                  minWidth: '320px',
                  maxWidth: '380px',
                  maxHeight: '360px',
                  overflowY: 'auto',
                  zIndex: 100,
                  marginTop: '10px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                }}
              >
                <Box
                  sx={{
                    padding: '14px 18px',
                    borderBottom: `2px solid ${borderColor}`,
                    fontWeight: 800,
                    fontSize: '15px',
                  }}
                >
                  Lab Alerts & Notifications
                </Box>
                {notifications.map((notif) => (
                  <Box
                    key={notif.id}
                    sx={{
                      padding: '12px 18px',
                      borderBottom: `1px solid ${borderColor}`,
                      '&:hover': {
                        bgcolor: darkMode ? '#1e293b' : '#f1f5f9',
                      },
                    }}
                  >
                    <Box sx={{ fontSize: '14px', fontWeight: 600 }}>{notif.message}</Box>
                    <Box sx={{ fontSize: '12px', color: mutedColor, marginTop: '2px' }}>
                      {notif.time}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          {/* User Badge */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              bgcolor: darkMode ? '#1e293b' : '#f1f5f9',
              border: `2px solid ${borderColor}`,
              borderRadius: '10px',
              padding: '6px 12px',
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                bgcolor: '#2563eb',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '13px',
              }}
            >
              {initials}
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box sx={{ fontSize: '14px', fontWeight: 700, color: textColor }}>
                {displayName}
              </Box>
            </Box>
          </Box>

          {/* Prominent, Elderly-friendly Direct Logout Button */}
          <Tooltip title="Sign Out of HJM Dental Lab">
            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 16px',
                borderRadius: '10px',
                border: '2px solid #ef4444',
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#ef4444',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#ef4444'
                e.currentTarget.style.color = '#ffffff'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'
                e.currentTarget.style.color = '#ef4444'
              }}
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          gridArea: 'main',
          padding: { xs: '16px', md: '24px' },
          boxSizing: 'border-box',
          bgcolor: bgColor,
          color: textColor,
          zoom: 'var(--ui-scale, 1)',
          transformOrigin: 'top left',
          overflow: 'auto',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}
