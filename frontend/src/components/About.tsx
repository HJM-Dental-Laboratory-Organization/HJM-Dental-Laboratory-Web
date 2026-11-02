import React from 'react'
import { Box } from '@mui/material'
import { useTheme } from '../context/ThemeContext'

const About: React.FC = () => {
  const { darkMode } = useTheme()

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: '24px' }}>
      {/* Header with Logo */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '40px',
          marginBottom: '24px',
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            width: 160,
            height: 120,
            margin: '0 auto 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="https://cdn.builder.io/api/v1/image/assets%2Fa8730c0eca614f559671b0f7b5249ce8%2F12403c1a7f8045688f467244c88b0c30?format=webp&width=800"
            alt="HJM Logo"
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
        </Box>
        <h1 style={{ margin: '0 0 12px 0', fontSize: '32px', fontWeight: 700 }}>
          HJM Dental Laboratory
        </h1>
        <p style={{ margin: 0, fontSize: '16px', color: mutedColor, lineHeight: '1.6' }}>
          Modern laboratory management system designed to optimize your dental laboratory operations
        </p>
      </Box>

      {/* Main About Card */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '32px',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '32px',
            alignItems: 'center',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 16px 0', fontSize: '20px', fontWeight: 600 }}>
              Dental Laboratory Management System
            </h2>
            <p
              style={{
                margin: '0 0 16px 0',
                fontSize: '14px',
                color: mutedColor,
                lineHeight: '1.6',
              }}
            >
              A comprehensive solution for managing dental laboratory operations, including job
              orders, case tracking, deliveries, and financial management.
            </p>
            <p
              style={{
                margin: '0 0 16px 0',
                fontSize: '14px',
                color: mutedColor,
                lineHeight: '1.6',
              }}
            >
              Our system is designed to streamline workflows, improve efficiency, and provide
              real-time visibility into laboratory operations for dental professionals and
              administrators.
            </p>
          </div>
          <Box
            sx={{
              bgcolor: panel2Color,
              border: `2px solid #2f7dff`,
              borderRadius: '12px',
              padding: '24px',
              textAlign: 'center',
            }}
          >
            <div
              style={{ fontSize: '48px', fontWeight: 700, color: '#2f7dff', marginBottom: '12px' }}
            >
              DLS
            </div>
            <div style={{ fontSize: '14px', fontWeight: 600 }}>Version 1.0.0</div>
            <div style={{ fontSize: '12px', color: mutedColor, marginTop: '8px' }}>
              Dental Laboratory System
            </div>
          </Box>
        </div>
      </Box>

      {/* Features */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>Key Features</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div
            style={{
              padding: '16px',
              backgroundColor: panel2Color,
              borderRadius: '8px',
              borderLeft: '4px solid #2f7dff',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
              Job Order Management
            </div>
            <div style={{ fontSize: '12px', color: mutedColor }}>
              Track and manage dental laboratory job orders with detailed descriptions and
              deadlines.
            </div>
          </div>
          <div
            style={{
              padding: '16px',
              backgroundColor: panel2Color,
              borderRadius: '8px',
              borderLeft: '4px solid #39d98a',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
              Case Tracking
            </div>
            <div style={{ fontSize: '12px', color: mutedColor }}>
              Monitor in-progress and completed cases with real-time status updates.
            </div>
          </div>
          <div
            style={{
              padding: '16px',
              backgroundColor: panel2Color,
              borderRadius: '8px',
              borderLeft: '4px solid #ffb020',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
              Pickup Monitoring
            </div>
            <div style={{ fontSize: '12px', color: mutedColor }}>
              Manage pickups and deliveries with messenger tracking and status updates.
            </div>
          </div>
          <div
            style={{
              padding: '16px',
              backgroundColor: panel2Color,
              borderRadius: '8px',
              borderLeft: '4px solid #2f7dff',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
              Financial Management
            </div>
            <div style={{ fontSize: '12px', color: mutedColor }}>
              Track clinic accounts, generate statements, and manage payments.
            </div>
          </div>
          <div
            style={{
              padding: '16px',
              backgroundColor: panel2Color,
              borderRadius: '8px',
              borderLeft: '4px solid #39d98a',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
              Price Management
            </div>
            <div style={{ fontSize: '12px', color: mutedColor }}>
              Maintain and manage pricing for various dental laboratory services and procedures.
            </div>
          </div>
          <div
            style={{
              padding: '16px',
              backgroundColor: panel2Color,
              borderRadius: '8px',
              borderLeft: '4px solid #ffb020',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
              Multi-User Support
            </div>
            <div style={{ fontSize: '12px', color: mutedColor }}>
              Collaborate with team members with role-based access and permissions.
            </div>
          </div>
        </div>
      </Box>

      {/* Team/Contact */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>
          Contact Information
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <div
              style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
            >
              Email
            </div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>support@dentallabs.com</div>
          </div>
          <div>
            <div
              style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
            >
              Phone
            </div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>(02) 555-0100</div>
          </div>
          <div>
            <div
              style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
            >
              Address
            </div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>
              123 Laboratory Complex, Metro Manila
            </div>
          </div>
          <div>
            <div
              style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
            >
              Website
            </div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>www.dentallabs.com</div>
          </div>
        </div>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          bgcolor: panel2Color,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: mutedColor }}>
          © 2025 Dental Laboratory Management System. All rights reserved.
        </p>
        <p style={{ margin: 0, fontSize: '12px', color: mutedColor }}>
          Version 1.0.0 | Last Updated: 2025
        </p>
      </Box>
    </Box>
  )
}

export default About
