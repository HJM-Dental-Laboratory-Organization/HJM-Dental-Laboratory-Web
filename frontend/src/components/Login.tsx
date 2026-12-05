import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Box } from '@mui/material'
import { AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useDesign } from '../theme/design'
import { Button, Field } from '../shared/ui'
import './Login.css'

const slideImages = [
  'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2F689e629700e64f1bb4fa3d480b77d5f2?format=webp&width=1200',
  'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ff3e4ec80ea4741c88f68ceaa9aa77062?format=webp&width=1200',
  'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ffb9f01de2d1e4ff3abfa9039392f7ea9?format=webp&width=1200',
]

/** Turn technical transport errors into something a non-technical user can act on. */
function friendlyError(message?: string): string {
  if (!message) return 'We could not sign you in. Please check your details and try again.'
  if (/status code 5\d\d|network error|timeout|ECONN/i.test(message)) {
    return 'The system is not responding right now. Please try again in a moment, or contact your administrator.'
  }
  return message
}

const Login: React.FC = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { c, fonts } = useDesign()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter both your email address and your password.')
      return
    }

    setIsLoading(true)
    try {
      const result = await login(email, password)
      if (result && result.success) {
        const role = String(result.user?.role || '').toLowerCase()
        if (role === 'client' || role === 'dentist') {
          navigate('/portal')
        } else if (role === 'sysadmin') {
          navigate('/system')
        } else {
          navigate('/admin')
        }
      } else {
        setError(friendlyError(result?.error))
      }
    } catch (err: any) {
      setError(friendlyError(err?.message))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
        bgcolor: c.bg,
        color: c.text,
      }}
    >
      {/* ---------- Welcome panel ---------- */}
      <Box
        sx={{
          position: 'relative',
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '56px',
          overflow: 'hidden',
          bgcolor: c.navBg,
          color: '#FFFFFF',
        }}
      >
        <div className="slideshow-container" aria-hidden>
          {slideImages.map((image, index) => (
            <div
              key={image}
              className="slideshow-slide"
              style={{ backgroundImage: `url(${image})`, animationDelay: `${index * 6}s` }}
            />
          ))}
        </div>
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            background: 'linear-gradient(180deg, rgba(12,74,110,0.58) 0%, rgba(7,42,72,0.94) 76%)',
          }}
        />
        <Box sx={{ position: 'relative', zIndex: 3, maxWidth: 480 }}>
          <Box
            aria-hidden
            sx={{
              width: 96,
              height: 96,
              borderRadius: '50%',
              bgcolor: '#FFFFFF',
              border: '3px solid rgba(255,255,255,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '26px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
              overflow: 'hidden',
            }}
          >
            <img
              src="/hjm-logo.png"
              alt="HJM Dental Laboratory Logo"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transform: 'translate(-2px, 2px) scale(1.25)',
                display: 'block',
              }}
            />
          </Box>
          <Box
            component="p"
            sx={{
              m: 0,
              fontFamily: fonts.display,
              fontSize: '2.5rem',
              fontWeight: 700,
              lineHeight: 1.15,
            }}
          >
            HJM Dental Laboratory
          </Box>
          <Box component="p" sx={{ margin: '12px 0 0', fontSize: '1.08rem', color: '#BAE6FD', lineHeight: 1.55 }}>
            Every case, partner clinic, and due date in one place.
          </Box>
        </Box>
      </Box>

      {/* ---------- Sign-in form ---------- */}
      <Box
        component="main"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: { xs: '24px 16px', md: '48px' },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 480 }}>
          <Box
            sx={{
              bgcolor: c.surface,
              border: `1px solid ${c.border}`,
              borderRadius: '24px',
              boxShadow: c.shadow,
              padding: { xs: '28px 22px', sm: '40px' },
            }}
          >
            <Box
              aria-hidden
              sx={{
                display: { xs: 'flex', md: 'none' },
                width: 72,
                height: 72,
                borderRadius: '50%',
                bgcolor: '#FFFFFF',
                border: `2px solid ${c.primary}`,
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 18px',
                overflow: 'hidden',
              }}
            >
              <img
                src="/hjm-logo.png"
                alt="HJM Dental Laboratory Logo"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  transform: 'translate(-2px, 2px) scale(1.25)',
                  display: 'block',
                }}
              />
            </Box>
            <Box
              component="h1"
              sx={{ m: 0, fontFamily: fonts.display, fontSize: '1.85rem', lineHeight: 1.2, color: c.text }}
            >
              Dental Laboratory Management System
            </Box>
            <Box sx={{ margin: '10px 0 28px', fontSize: '1rem', color: c.textSoft }}>
              Sign in to your clinic or laboratory account.
            </Box>

            <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '22px' }}>
              {error && (
                <Box
                  id="form-error"
                  role="alert"
                  sx={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'flex-start',
                    padding: '16px 18px',
                    borderRadius: '14px',
                    bgcolor: c.dangerSoft,
                    border: `2px solid ${c.danger}`,
                    color: c.danger,
                    fontSize: '1rem',
                    fontWeight: 700,
                    lineHeight: 1.4,
                  }}
                >
                  <AlertCircle size={22} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden />
                  <span>{error}</span>
                </Box>
              )}

              <Field label="Email address" htmlFor="email-input">
                <input
                  id="email-input"
                  className="hjm-input"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  aria-describedby={error ? 'form-error' : undefined}
                  aria-invalid={error ? true : undefined}
                />
              </Field>

              <Field label="Password" htmlFor="password-input">
                <Box sx={{ display: 'flex', gap: '10px' }}>
                  <input
                    id="password-input"
                    className="hjm-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                    aria-describedby={error ? 'form-error' : undefined}
                    aria-invalid={error ? true : undefined}
                  />
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{ minWidth: 92, minHeight: 56 }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </Button>
                </Box>
              </Field>

              <Button type="submit" loading={isLoading} fullWidth>
                {isLoading ? 'Signing in…' : 'Sign in'}
              </Button>

              <Box sx={{ textAlign: 'center' }}>
                <Link to="/forgot-password" style={{ fontSize: '1.02rem' }}>
                  Forgot your password?
                </Link>
              </Box>
            </form>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export default Login
