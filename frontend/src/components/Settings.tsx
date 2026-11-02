import React, { useState } from 'react'
import { Box } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

interface SettingsForm {
  companyName: string
  email: string
  phone: string
  address: string
  taxId: string
  currency: string
  timezone: string
  dateFormat: string
}

const Settings: React.FC = () => {
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { user } = useAuth()
  const [settings, setSettings] = useState<SettingsForm>({
    companyName: 'Dental Laboratory Systems',
    email: 'admin@dentallabs.com',
    phone: '(02) 555-0100',
    address: '123 Laboratory Complex, Metro Manila',
    taxId: 'TAX-123456789',
    currency: 'PHP',
    timezone: 'Asia/Manila',
    dateFormat: 'DD/MM/YYYY',
  })

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'

  const handleInputChange = (field: keyof SettingsForm, value: string) => {
    setSettings((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    console.log('Settings saved:', settings)
    alert('Settings saved successfully!')
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: '24px' }}>
      <h1 style={{ margin: '0 0 24px 0', fontSize: '24px', fontWeight: 600 }}>Settings</h1>

      {/* Theme Settings */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>Appearance</h2>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            backgroundColor: panel2Color,
            borderRadius: '8px',
            border: `1px solid ${borderColor}`,
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>Dark Mode</div>
            <div style={{ fontSize: '12px', color: mutedColor, marginTop: '4px' }}>
              Toggle between light and dark theme
            </div>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{
              padding: '6px 12px',
              backgroundColor: darkMode ? '#2f7dff' : panel2Color,
              color: darkMode ? '#ffffff' : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 500,
              transition: 'all 0.2s',
            }}
          >
            {darkMode ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        {/* UI Scale Settings */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            backgroundColor: panel2Color,
            borderRadius: '8px',
            border: `1px solid ${borderColor}`,
            marginTop: '16px',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
              Interface Scale
            </div>
            <div style={{ fontSize: '12px', color: mutedColor }}>Current scale: {uiScale}%</div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => setUiScale(Math.max(50, uiScale - 10))}
              style={{
                padding: '8px 12px',
                backgroundColor: panel2Color,
                color: textColor,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 500,
              }}
            >
              −
            </button>
            <input
              type="range"
              min="50"
              max="150"
              value={uiScale}
              onChange={(e) => setUiScale(parseInt(e.target.value))}
              style={{
                width: '150px',
                cursor: 'pointer',
              }}
            />
            <button
              onClick={() => setUiScale(Math.min(200, uiScale + 10))}
              style={{
                padding: '8px 12px',
                backgroundColor: panel2Color,
                color: textColor,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 500,
              }}
            >
              +
            </button>
            <button
              onClick={() => setUiScale(100)}
              style={{
                padding: '8px 12px',
                backgroundColor: '#2f7dff',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 500,
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </Box>

      {/* Company Settings */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>
          Company Information
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            marginBottom: '16px',
          }}
        >
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Company Name
            </label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                color: textColor,
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Tax ID
            </label>
            <input
              type="text"
              value={settings.taxId}
              onChange={(e) => handleInputChange('taxId', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                color: textColor,
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Email
            </label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                color: textColor,
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Phone
            </label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                color: textColor,
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Address
            </label>
            <textarea
              value={settings.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                color: textColor,
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box',
                minHeight: '80px',
                resize: 'vertical',
              }}
            />
          </div>
        </div>
      </Box>

      {/* System Settings */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>System Settings</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Currency
            </label>
            <select
              value={settings.currency}
              onChange={(e) => handleInputChange('currency', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                color: textColor,
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            >
              <option>PHP</option>
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
            </select>
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Timezone
            </label>
            <select
              value={settings.timezone}
              onChange={(e) => handleInputChange('timezone', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                color: textColor,
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            >
              <option>Asia/Manila</option>
              <option>Asia/Tokyo</option>
              <option>America/New_York</option>
              <option>Europe/London</option>
            </select>
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: mutedColor,
                marginBottom: '6px',
                fontWeight: 500,
              }}
            >
              Date Format
            </label>
            <select
              value={settings.dateFormat}
              onChange={(e) => handleInputChange('dateFormat', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                color: textColor,
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            >
              <option>DD/MM/YYYY</option>
              <option>MM/DD/YYYY</option>
              <option>YYYY-MM-DD</option>
            </select>
          </div>
        </div>
      </Box>

      {/* Danger Zone */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid #ff4d4f`,
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600, color: '#ff4d4f' }}>
          Danger Zone
        </h2>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            backgroundColor: panel2Color,
            borderRadius: '8px',
            border: `1px solid #ff4d4f`,
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>Reset System Data</div>
            <div style={{ fontSize: '12px', color: mutedColor, marginTop: '4px' }}>
              This action will clear all system data. This cannot be undone.
            </div>
          </div>
          <button
            style={{
              padding: '8px 16px',
              backgroundColor: '#ff4d4f',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            Reset All
          </button>
        </div>
      </Box>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          onClick={handleSave}
          style={{
            padding: '10px 20px',
            backgroundColor: '#39d98a',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          Save Settings
        </button>
        <button
          style={{
            padding: '10px 20px',
            backgroundColor: panel2Color,
            color: textColor,
            border: `1px solid ${borderColor}`,
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          Cancel
        </button>
      </div>
    </Box>
  )
}

export default Settings
