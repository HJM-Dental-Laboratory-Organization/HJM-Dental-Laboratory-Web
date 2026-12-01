import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Box } from '@mui/material'
import { AlertCircle, ClipboardList, Users, Type } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useDesign } from '../theme/design'
import { Button, Field } from '../shared/ui'
import './Login.css'

const slideImages = [
  'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2F689e629700e64f1bb4fa3d480b77d5f2?format=webp&width=1200',
  'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ff3e4ec80ea4741c88f68ceaa9aa77062?format=webp&width=1200',
  'https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ffb9f01de2d1e4ff3abfa9039392f7ea9?format=webp&width=1200',
]

const highlights = [
  { icon: ClipboardList, text: 'Follow every case from intake to pickup' },
  { icon: Users, text: 'Dentist directory and price list in one place' },
  { icon: Type, text: 'Adjustable text size, light and dark screens' },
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
        if (result.user?.role === 'client' || result.user?.role === 'dentist') {
          navigate('/portal')
        } else {
          navigate('/')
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
            background: 'linear-gradient(180deg, rgba(12,59,56,0.55) 0%, rgba(12,59,56,0.94) 72%)',
          }}
        />
        <Box sx={{ position: 'relative', zIndex: 3, maxWidth: 520 }}>
          <Box
            aria-hidden
            sx={{
              width: 76,
              height: 52,
              borderRadius: '14px',
              bgcolor: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: '6px',
              marginBottom: '28px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.14)',
              overflow: 'hidden',
            }}
          >
            <img
              src="/hjm-logo.png"
              alt="HJM Dental Laboratory Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </Box>
          <Box
            component="p"
            sx={{
              m: 0,
              fontFamily: fonts.display,
              fontSize: '2.8rem',
              fontWeight: 700,
              lineHeight: 1.1,
            }}
          >
            Welcome back to the lab.
          </Box>
          <Box component="p" sx={{ margin: '14px 0 32px', fontSize: '1.15rem', color: '#CFE6E1', lineHeight: 1.5 }}>
            Every case, every dentist and every due date, clearly in one place.
          </Box>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: '14px' }}>
            {highlights.map(({ icon: Icon, text }) => (
              <Box
                component="li"
                key={text}
                sx={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '1.05rem', fontWeight: 600 }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '12px',
                    bgcolor: 'rgba(255,255,255,0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} />
                </Box>
                {text}
              </Box>
            ))}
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
                width: 68,
                height: 48,
                borderRadius: '12px',
                bgcolor: '#FFFFFF',
                border: `1.5px solid ${c.border}`,
                alignItems: 'center',
                justifyContent: 'center',
                p: '4px',
                margin: '0 auto 18px',
                overflow: 'hidden',
              }}
            >
              <img
                src="/hjm-logo.png"
                alt="HJM Dental Laboratory Logo"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </Box>
            <Box
              component="h1"
              sx={{ m: 0, fontFamily: fonts.display, fontSize: '1.9rem', lineHeight: 1.2, color: c.text }}
            >
              Dental Laboratory Management System
            </Box>
            <Box sx={{ margin: '10px 0 28px', fontSize: '1.05rem', color: c.textSoft }}>
              Please sign in with your staff account.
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

          {/* Fast Switcher for Demo / Testing */}
          <Box
            sx={{
              marginTop: '22px',
              padding: '14px 16px',
              borderRadius: '12px',
              bgcolor: c.surfaceAlt,
              border: '1px solid ' + c.border,
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <Box sx={{ fontSize: '0.78rem', fontWeight: 700, color: c.textMute, textTransform: 'uppercase' }}>
              Portal Demo Accounts:
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@hjmclinic.com')
                  setPassword('admin123')
                }}
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid ' + c.border,
                  backgroundColor: c.surface,
                  color: c.text,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div>🔒 <strong>Admin Portal</strong></div>
                <div style={{ color: c.textSoft, fontSize: '0.72rem' }}>admin@hjmclinic.com</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('client@smiledental.com')
                  setPassword('client123')
                }}
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid ' + c.border,
                  backgroundColor: c.surface,
                  color: c.text,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div>🦷 <strong>Client Portal</strong></div>
                <div style={{ color: c.textSoft, fontSize: '0.72rem' }}>client@smiledental.com</div>
              </button>
            </Box>
          </Box>

          <Box sx={{ marginTop: '16px', textAlign: 'center', color: c.textMute, fontSize: '0.88rem' }}>
            Staff access only. Ask your administrator if you need an account.
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export default Login
