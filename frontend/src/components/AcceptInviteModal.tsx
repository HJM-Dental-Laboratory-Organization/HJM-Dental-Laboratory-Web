import React, { useState, useEffect } from 'react'
import { Box } from '@mui/material'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

interface AcceptInviteModalProps {
  inviteCode: string
  onClose: () => void
  onSuccess?: () => void
}

const AcceptInviteModal: React.FC<AcceptInviteModalProps> = ({
  inviteCode,
  onClose,
  onSuccess,
}) => {
  const { acceptInvite } = useAuth()
  const { darkMode } = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#d9dce3'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        onClose()
        onSuccess?.()
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [success, onClose, onSuccess])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (!email || !password || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setIsLoading(true)
    try {
      await acceptInvite(inviteCode, email, password)
      setSuccess(true)
    } catch (err) {
      setError((err as Error).message || 'Failed to accept invitation. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '20px',
      }}
      onClick={onClose}
    >
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '20px',
          padding: '50px',
          width: '100%',
          maxWidth: '480px',
          boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.3)' : '0 10px 40px rgba(0,0,0,0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Logo and Title */}
        <Box sx={{ marginBottom: '32px', textAlign: 'center' }}>
          <Box
            sx={{
              width: 180,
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
          <h1 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 600 }}>
            Accept Invitation
          </h1>
          <p style={{ margin: 0, fontSize: '14px', color: mutedColor }}>
            Set your password to create your account
          </p>
        </Box>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          {error && (
            <Box
              sx={{
                padding: '12px 16px',
                backgroundColor: 'rgba(255, 77, 79, 0.1)',
                border: '1px solid #ff4d4f',
                borderRadius: '8px',
                color: '#ff4d4f',
                fontSize: '14px',
              }}
            >
              {error}
            </Box>
          )}

          {success && (
            <Box
              sx={{
                padding: '12px 16px',
                backgroundColor: 'rgba(57, 217, 138, 0.1)',
                border: '1px solid #39d98a',
                borderRadius: '8px',
                color: '#39d98a',
                fontSize: '14px',
              }}
            >
              Account created successfully! Redirecting...
            </Box>
          )}

          {/* Email Input */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 500,
                marginBottom: '8px',
                color: textColor,
              }}
            >
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: '16px',
                backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
                border: `1px solid ${borderColor}`,
                borderRadius: '10px',
                color: textColor,
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2f7dff'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor
              }}
            />
          </div>

          {/* Password Input */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 500,
                marginBottom: '8px',
                color: textColor,
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: '16px',
                backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
                border: `1px solid ${borderColor}`,
                borderRadius: '10px',
                color: textColor,
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2f7dff'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor
              }}
            />
          </div>

          {/* Confirm Password Input */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 500,
                marginBottom: '8px',
                color: textColor,
              }}
            >
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: '16px',
                backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
                border: `1px solid ${borderColor}`,
                borderRadius: '10px',
                color: textColor,
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2f7dff'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor
              }}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || success}
            style={{
              padding: '14px 16px',
              fontSize: '16px',
              fontWeight: 600,
              backgroundColor: isLoading || success ? '#6fa3e8' : '#2f7dff',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              cursor: isLoading || success ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s',
              marginTop: '8px',
            }}
            onMouseEnter={(e) => {
              if (!isLoading && !success) {
                ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2563d4'
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading && !success) {
                ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2f7dff'
              }
            }}
          >
            {isLoading ? 'Creating Account...' : success ? 'Account Created' : 'Create Account'}
          </button>

          {!success && (
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '14px 16px',
                fontSize: '16px',
                fontWeight: 600,
                backgroundColor: 'transparent',
                color: '#2f7dff',
                border: `2px solid ${borderColor}`,
                borderRadius: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#2f7dff'
                ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = darkMode
                  ? '#1d222b'
                  : '#f5f6f8'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.borderColor = borderColor
                ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </Box>
    </Box>
  )
}

export default AcceptInviteModal
