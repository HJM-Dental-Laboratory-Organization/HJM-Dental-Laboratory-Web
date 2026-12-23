import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Box } from '@mui/material'
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react'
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
        position: 'relative',
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
        bgcolor: c.bg,
        color: c.text,
      }}
    >
      {/* ---------- Mobile fading background (behind sign-in card) ---------- */}
      <Box
        aria-hidden
        sx={{
          display: { xs: 'block', md: 'none' },
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          bgcolor: c.navBg,
          pointerEvents: 'none',
        }}
      >
        <div className="slideshow-container">
          {slideImages.map((image, index) => (
            <div
              key={`mob-${image}`}
              className="slideshow-slide"
              style={{ backgroundImage: `url(${image})`, animationDelay: `${index * 6}s` }}
            />
          ))}
        </div>
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            background:
              'linear-gradient(180deg, rgba(12,74,110,0.62) 0%, rgba(7,42,72,0.92) 76%)',
          }}
        />
      </Box>
      {/* ---------- Welcome panel with fading background ---------- */}
      <Box
        sx={{
          position: 'relative',
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 52px 56px',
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
            background:
              'linear-gradient(180deg, rgba(12,74,110,0.56) 0%, rgba(7,42,72,0.92) 76%)',
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 3 }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: '#E0F2FE',
              textDecoration: 'none',
              fontSize: '0.88rem',
              fontWeight: 600,
              padding: '8px 14px',
              borderRadius: '999px',
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <ArrowLeft size={15} />
            Back to home
          </Link>
        </Box>

        <Box sx={{ position: 'relative', zIndex: 3, maxWidth: 460 }}>
          <img
            src="/hjm-logo.png"
            alt="HJM Dental Laboratory Logo"
            style={{
              height: 58,
              width: 'auto',
              objectFit: 'contain',
              display: 'block',
              marginBottom: '18px',
              filter: 'brightness(0) invert(1) drop-shadow(0 2px 10px rgba(0, 0, 0, 0.35))',
            }}
          />
          <Box
            component="h2"
            sx={{
              m: 0,
              fontFamily: fonts.display,
              fontSize: '2.35rem',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
            }}
          >
            HJM Dental Laboratory
          </Box>
          <Box
            component="p"
            sx={{ m: '10px 0 0', fontSize: '1.02rem', color: '#BAE6FD', lineHeight: 1.55 }}
          >
            Every case, partner clinic, and due date in one place.
          </Box>
        </Box>
      </Box>

      {/* ---------- Sign-in form ---------- */}
      <Box
        component="main"
        sx={{
          position: 'relative',
          zIndex: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: { xs: '24px 16px', md: '48px' },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          <Box
            sx={{
              bgcolor: c.surface,
              border: `1px solid ${c.border}`,
              borderRadius: '20px',
              boxShadow: c.shadow,
              padding: { xs: '28px 22px', sm: '36px 34px' },
            }}
          >
            <Box
              sx={{
                display: { xs: 'flex', md: 'none' },
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: '20px',
              }}
            >
              <Link
                to="/"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.84rem',
                  color: c.textSoft,
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                <ArrowLeft size={15} />
                Home
              </Link>
              <img
                src="/hjm-logo.png"
                alt="HJM Dental Laboratory"
                style={{ height: 34, objectFit: 'contain' }}
              />
            </Box>

            <Box
              sx={{
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: c.primary,
                mb: '6px',
              }}
            >
              HJM Lab Portal
            </Box>
            <Box
              component="h1"
              sx={{
                m: 0,
                fontFamily: fonts.display,
                fontSize: '1.65rem',
                fontWeight: 800,
                lineHeight: 1.2,
                color: c.text,
              }}
            >
              Welcome back
            </Box>
            <Box sx={{ margin: '6px 0 24px', fontSize: '0.92rem', color: c.textSoft }}>
              Sign in to your clinic or laboratory account.
            </Box>

            <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '18px' }}>
              {error && (
                <Box
                  id="form-error"
                  role="alert"
                  sx={{
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'flex-start',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    bgcolor: c.dangerSoft,
                    border: `1px solid ${c.danger}`,
                    color: c.danger,
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    lineHeight: 1.4,
                  }}
                >
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden />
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
                <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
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
                    style={{ paddingRight: '48px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '4px',
                      width: 44,
                      height: 44,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'transparent',
                      border: 'none',
                      color: c.textSoft,
                      cursor: 'pointer',
                      borderRadius: '8px',
                    }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </Box>
              </Field>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: '-6px' }}>
                <Link
                  to="/forgot-password"
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: c.primary,
                    textDecoration: 'none',
                  }}
                >
                  Forgot your password?
                </Link>
              </Box>

              <Button type="submit" loading={isLoading} fullWidth size="lg">
                {isLoading ? 'Signing in…' : 'Sign in'}
              </Button>

              <Box
                sx={{
                  textAlign: 'center',
                  pt: '10px',
                  borderTop: `1px solid ${c.border}`,
                  fontSize: '0.84rem',
                  color: c.textSoft,
                }}
              >
                Don&apos;t have an account?{' '}
                <Link
                  to="/register"
                  style={{ color: c.primary, fontWeight: 600, textDecoration: 'none' }}
                >
                  Register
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
