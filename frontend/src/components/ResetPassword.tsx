import React, { useState } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import { authService, api } from '../services'
import { useTheme } from '../context/ThemeContext'
import { useEffect } from 'react'

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const emailFromLink = searchParams.get('email') || ''
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isValidLink, setIsValidLink] = useState<boolean | null>(null)

  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const borderColor = darkMode ? '#2a2f3a' : '#d9dce3'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    // Validate token and email presence
    if (!token) return setError('Missing token')
    const normalizedEmail = (emailFromLink || '').toString().trim().toLowerCase()
    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
    if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
      return setError('Invalid or missing email in reset link')
    }
    if (isValidLink === false) return setError('Reset link is invalid or expired')
    if (!password || !confirm) return setError('Please fill in both fields')
    if (password !== confirm) return setError('Passwords do not match')
    if (password.length < 8) return setError('Password must be at least 8 characters')
    setIsLoading(true)
    try {
      await authService.resetPassword(token, password)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 1500)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to reset password')
    } finally {
      setIsLoading(false)
    }
  }

  // On mount, validate token+email with server
  useEffect(() => {
    let mounted = true
    const validate = async () => {
      if (!token) {
        if (mounted) setIsValidLink(false)
        return
      }
      try {
        const resp = await api.post('/auth/validate-reset', { token, email: emailFromLink })
        if (mounted) setIsValidLink(!!resp.data?.valid)
      } catch (err: any) {
        if (mounted) setIsValidLink(false)
      }
    }
    validate()
    return () => {
      mounted = false
    }
  }, [token, emailFromLink])

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        bgcolor: darkMode ? '#0f1115' : '#f6f7fb',
        color: textColor,
        padding: '20px',
      }}
    >
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '20px',
          padding: '40px',
          width: '100%',
          maxWidth: '420px',
          boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.3)' : '0 10px 40px rgba(0,0,0,0.1)',
        }}
      >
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
          <h1 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 600 }}>Reset Password</h1>
          <p style={{ margin: 0, fontSize: '14px', color: mutedColor }}>
            Enter a new password for your account
          </p>
        </Box>

        {error && (
          <Box
            sx={{
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 77, 79, 0.1)',
              border: '1px solid #ff4d4f',
              borderRadius: '8px',
              color: '#ff4d4f',
              fontSize: '14px',
              mb: 2,
            }}
          >
            {error}
          </Box>
        )}

        {isValidLink === false && (
          <Box
            sx={{
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 77, 79, 0.1)',
              border: '1px solid #ff4d4f',
              borderRadius: '8px',
              color: '#ff4d4f',
              fontSize: '14px',
              mb: 2,
            }}
          >
            This reset link is invalid or expired. Request a new reset link.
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
              mb: 2,
            }}
          >
            Password updated. Redirecting to login...
          </Box>
        )}

        {isValidLink === null && (
          <Box
            sx={{
              padding: '12px 16px',
              backgroundColor: darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
              borderRadius: '8px',
              color: mutedColor,
              fontSize: '14px',
              mb: 2,
            }}
          >
            Validating reset link...
          </Box>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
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
              Account
            </label>
            <input
              type="email"
              value={emailFromLink}
              readOnly
              disabled
              style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: '16px',
                backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
                border: `1px solid ${borderColor}`,
                borderRadius: '10px',
                color: textColor,
                boxSizing: 'border-box',
              }}
            />
          </div>

          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              fontSize: '16px',
              backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
              border: `1px solid ${borderColor}`,
              borderRadius: '10px',
              color: textColor,
            }}
            disabled={isValidLink === false || isValidLink === null || success}
          />

          <input
            type="password"
            placeholder="Confirm password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              fontSize: '16px',
              backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
              border: `1px solid ${borderColor}`,
              borderRadius: '10px',
              color: textColor,
            }}
            disabled={isValidLink === false || isValidLink === null || success}
          />

          <button
            type="submit"
            disabled={isLoading || success || isValidLink === false || isValidLink === null}
            style={{
              padding: '14px 16px',
              fontSize: '16px',
              fontWeight: 600,
              backgroundColor: isLoading || success ? '#6fa3e8' : '#2f7dff',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              cursor: isLoading || success ? 'not-allowed' : 'pointer',
            }}
          >
            {isLoading ? 'Saving...' : success ? 'Saved' : 'Save Password'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: '14px', color: mutedColor }}>
            <Link
              to="/forgot-password"
              style={{ color: '#2f7dff', textDecoration: 'none', fontWeight: 600 }}
            >
              ← Request new reset link
            </Link>{' '}
            <span style={{ marginLeft: 8 }}>
              <Link
                to="/login"
                style={{ color: '#2f7dff', textDecoration: 'none', fontWeight: 600 }}
              >
                Back to Login
              </Link>
            </span>
          </p>
        </div>
      </Box>
    </Box>
  )
}

export default ResetPassword
