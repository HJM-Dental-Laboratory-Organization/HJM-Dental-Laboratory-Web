import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Box } from '@mui/material'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { Eye, EyeOff } from 'lucide-react'
import './Login.css'

const Login: React.FC = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { darkMode } = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const bgColor = darkMode ? '#0b0f19' : '#f8fafc'
  const panelColor = darkMode ? '#131b2e' : '#ffffff'
  const textColor = darkMode ? '#ffffff' : '#0f172a'
  const borderColor = darkMode ? '#334155' : '#cbd5e1'
  const mutedColor = darkMode ? '#94a3b8' : '#475569'

  const slideImages = [
    'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2F689e629700e64f1bb4fa3d480b77d5f2?format=webp&width=800',
    'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ff3e4ec80ea4741c88f68ceaa9aa77062?format=webp&width=800',
    'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ffb9f01de2d1e4ff3abfa9039392f7ea9?format=webp&width=800',
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      if (!email || !password) {
        setError('Please fill in all fields')
        return
      }
      const result = await login(email, password)
      if (result && (result as any).success) {
        navigate('/')
      } else {
        setError((result as any).error || 'Invalid credentials or login failed. Please try again.')
      }
    } catch (err) {
      setError('Invalid credentials or login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        bgcolor: bgColor,
        color: textColor,
        position: 'relative',
        overflow: 'hidden',
        padding: '20px',
      }}
      className={`login-page ${darkMode ? 'login-page--dark' : 'login-page--light'}`}
    >
      {/* Slideshow Background */}
      <div className="slideshow-container">
        {slideImages.map((image, index) => (
          <div
            key={index}
            className="slideshow-slide"
            style={{
              backgroundImage: `url(${image})`,
              animationDelay: `${index * 6}s`,
            }}
          />
        ))}
      </div>

      <div
        className={`slideshow-overlay ${
          darkMode ? 'slideshow-overlay--dark' : 'slideshow-overlay--light'
        }`}
      />
      <div className="slideshow-vignette" />

      {/* Login Card - High Contrast & Large Readability */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `2px solid ${borderColor}`,
          borderRadius: '20px',
          padding: { xs: '32px 24px', sm: '48px 40px' },
          width: '100%',
          maxWidth: '460px',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* Logo and Title */}
        <Box sx={{ marginBottom: '28px', textAlign: 'center' }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              margin: '0 auto 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#2563eb',
              borderRadius: '20px',
              color: '#ffffff',
              fontSize: '32px',
              fontWeight: 900,
              boxShadow: '0 8px 24px rgba(37,99,235,0.4)',
            }}
          >
            HJM
          </Box>
          <h1
            style={{
              margin: 0,
              fontSize: '22px',
              fontWeight: 800,
              color: textColor,
              lineHeight: 1.3,
            }}
          >
            Dental Laboratory Management System
          </h1>
          <p style={{ margin: '6px 0 0 0', fontSize: '14px', color: mutedColor, fontWeight: 500 }}>
            Sign in with your staff or administrator account
          </p>
        </Box>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
          aria-label="Admin login form"
        >
          {/* Error Message */}
          {error && (
            <Box
              id="form-error"
              role="alert"
              aria-live="polite"
              sx={{
                padding: '14px 18px',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '2px solid #ef4444',
                borderRadius: '10px',
                color: '#ef4444',
                fontSize: '15px',
                fontWeight: 700,
              }}
            >
              {error}
            </Box>
          )}

          {/* Email Input */}
          <div>
            <label
              htmlFor="email-input"
              style={{
                display: 'block',
                fontSize: '15px',
                fontWeight: 800,
                marginBottom: '6px',
                color: textColor,
              }}
            >
              Email Address
            </label>
            <input
              id="email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. admin@hjmclinic.com"
              required
              aria-required="true"
              aria-describedby={error ? 'form-error' : undefined}
              aria-invalid={error ? 'true' : 'false'}
              style={{
                width: '100%',
                padding: '14px 16px',
                fontSize: '16px',
                fontWeight: 600,
                backgroundColor: darkMode ? '#0b0f19' : '#f8fafc',
                border: `2px solid ${borderColor}`,
                borderRadius: '10px',
                color: textColor,
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          {/* Password Input with Visibility Toggle */}
          <div>
            <label
              htmlFor="password-input"
              style={{
                display: 'block',
                fontSize: '15px',
                fontWeight: 800,
                marginBottom: '6px',
                color: textColor,
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                required
                aria-required="true"
                aria-describedby={error ? 'form-error' : undefined}
                aria-invalid={error ? 'true' : 'false'}
                style={{
                  width: '100%',
                  padding: '14px 50px 14px 16px',
                  fontSize: '16px',
                  fontWeight: 600,
                  backgroundColor: darkMode ? '#0b0f19' : '#f8fafc',
                  border: `2px solid ${borderColor}`,
                  borderRadius: '10px',
                  color: textColor,
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: mutedColor,
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Forgot Password Link */}
          <div style={{ textAlign: 'right' }}>
            <Link
              to="/forgot-password"
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#38bdf8',
                textDecoration: 'none',
              }}
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
            aria-label={isLoading ? 'Signing in, please wait' : 'Sign in to your account'}
            style={{
              padding: '16px',
              fontSize: '17px',
              fontWeight: 800,
              backgroundColor: isLoading ? '#64748b' : '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
              marginTop: '6px',
              boxShadow: '0 4px 16px rgba(37,99,235,0.4)',
            }}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Footer */}
        <div
          style={{
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: `2px solid ${borderColor}`,
            textAlign: 'center',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '13px',
              color: mutedColor,
              lineHeight: 1.5,
              fontWeight: 500,
            }}
          >
            Admin & Staff access only.
            <br />
            Contact system administrator for account credentials.
          </p>
        </div>
      </Box>
    </Box>
  )
}

export default Login
