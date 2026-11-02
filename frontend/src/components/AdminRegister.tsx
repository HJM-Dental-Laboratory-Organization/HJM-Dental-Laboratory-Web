import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const AdminRegister: React.FC = () => {
  const navigate = useNavigate()
  const { adminRegister, user } = useAuth()
  const { darkMode } = useTheme()
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [inviteCode, setInviteCode] = useState('')
  const [copiedCode, setCopiedCode] = useState(false)
  const [searchFilter, setSearchFilter] = useState('')
  const [emailError, setEmailError] = useState('')
  const [nameError, setNameError] = useState('')
  const [inviteHistory, setInviteHistory] = useState([
    {
      id: 1,
      email: 'john.doe@example.com',
      name: 'John Doe',
      date: '2024-01-15',
      status: 'accepted',
      code: 'INV-2024-001',
    },
    {
      id: 2,
      email: 'jane.smith@example.com',
      name: 'Jane Smith',
      date: '2024-01-10',
      status: 'pending',
      code: 'INV-2024-002',
    },
    {
      id: 3,
      email: 'mike.wilson@example.com',
      name: 'Mike Wilson',
      date: '2024-01-05',
      status: 'accepted',
      code: 'INV-2024-003',
    },
  ])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const filteredHistory = inviteHistory.filter(
    (invite) =>
      invite.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      invite.email.toLowerCase().includes(searchFilter.toLowerCase()),
  )

  const validateEmail = (emailValue: string): { isValid: boolean; error: string } => {
    if (!emailValue.trim()) {
      return { isValid: false, error: '' }
    }

    if (emailValue.includes('@@') || !emailValue.includes('@')) {
      return { isValid: false, error: 'Invalid email format' }
    }

    const [username, domain] = emailValue.split('@')

    if (!username) {
      return { isValid: false, error: 'Invalid email format' }
    }

    if (username.length < 3) {
      return { isValid: false, error: 'Email username must be at least 3 characters' }
    }

    if (username.length > 64) {
      return { isValid: false, error: 'Email username must be at most 64 characters' }
    }

    if (!/[a-zA-Z]/.test(username)) {
      return { isValid: false, error: 'Email username must contain at least one letter' }
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
      return {
        isValid: false,
        error:
          'Email username can only contain letters, numbers, periods, hyphens, and underscores',
      }
    }

    if (username.startsWith('.') || username.endsWith('.')) {
      return { isValid: false, error: 'Email username cannot start or end with a period' }
    }

    if (username.startsWith('-') || username.startsWith('_')) {
      return { isValid: false, error: 'Email username cannot start with hyphen or underscore' }
    }

    if (username.endsWith('-') || username.endsWith('_')) {
      return { isValid: false, error: 'Email username cannot end with hyphen or underscore' }
    }

    if (username.includes('..')) {
      return { isValid: false, error: 'Email username cannot have consecutive periods' }
    }

    if (!domain || !domain.includes('.')) {
      return { isValid: false, error: 'Invalid email domain format' }
    }

    const lastDotIndex = domain.lastIndexOf('.')
    const domainName = domain.substring(0, lastDotIndex)
    const tld = domain.substring(lastDotIndex + 1)

    if (!domainName || domainName.length < 2) {
      return { isValid: false, error: 'Email domain is too short' }
    }

    if (!/^[a-zA-Z0-9.-]+$/.test(domain)) {
      return { isValid: false, error: 'Invalid email domain format' }
    }

    if (domainName.startsWith('-') || domainName.endsWith('-')) {
      return { isValid: false, error: 'Email domain cannot start or end with hyphen' }
    }

    if (!tld || tld.length < 2 || tld.length > 6) {
      return { isValid: false, error: 'Invalid email TLD (must be 2-6 characters)' }
    }

    if (!/^[a-zA-Z]+$/.test(tld)) {
      return { isValid: false, error: 'Invalid email TLD (only letters allowed)' }
    }

    return { isValid: true, error: '' }
  }

  const validateName = (nameValue: string): { isValid: boolean; error: string } => {
    const trimmedName = nameValue.trim()

    if (!trimmedName) {
      return { isValid: false, error: '' }
    }

    if (trimmedName.length < 2) {
      return { isValid: false, error: 'Name must be at least 2 characters' }
    }

    if (trimmedName.length > 50) {
      return { isValid: false, error: 'Name cannot exceed 50 characters' }
    }

    if (!/\p{L}/u.test(trimmedName)) {
      return { isValid: false, error: 'Name must contain at least one letter' }
    }

    if (!/^[\p{L}\s\-'.]+$/u.test(trimmedName)) {
      return {
        isValid: false,
        error: 'Name can only contain letters, spaces, hyphens, apostrophes, and periods',
      }
    }

    if (/^\s|\s$/.test(trimmedName)) {
      return { isValid: false, error: 'Name cannot start or end with spaces' }
    }

    if (/^[\-'.]|[\-'.]$/.test(trimmedName)) {
      return { isValid: false, error: 'Name cannot start or end with special characters' }
    }

    if (/  /.test(trimmedName)) {
      return { isValid: false, error: 'Name cannot have consecutive spaces' }
    }

    if (/--/.test(trimmedName)) {
      return { isValid: false, error: 'Name cannot have consecutive hyphens' }
    }

    if (/'\'/.test(trimmedName)) {
      return { isValid: false, error: 'Name cannot have consecutive apostrophes' }
    }

    if (/\.\./.test(trimmedName)) {
      return { isValid: false, error: 'Name cannot have consecutive periods' }
    }

    return { isValid: true, error: '' }
  }

  const isNameValid = (nameValue: string) => validateName(nameValue).isValid
  const isEmailValid = (emailValue: string) => validateEmail(emailValue).isValid
  const isFormValid =
    name.trim() !== '' && isNameValid(name) && email.trim() !== '' && isEmailValid(email)

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#d9dce3'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isFormValid) {
      setError('Please fill in all fields with valid data')
      return
    }

    setError('')
    setSuccess('')
    setInviteCode('')

    if (!user || user.role !== 'admin') {
      setError('You do not have permission to invite users')
      return
    }

    const trimmedEmail = email.trim()
    const trimmedName = name.trim()

    if (!trimmedEmail || !trimmedName) {
      setError('Please fill in all fields')
      return
    }

    if (!isEmailValid(trimmedEmail)) {
      setError('Please enter a valid email address')
      return
    }

    setIsLoading(true)
    try {
      const code = await adminRegister(trimmedEmail, trimmedName)
      setInviteCode(code)
      setSuccess(`Invitation created! Share this code with ${trimmedEmail}:`)

      setInviteHistory((prev) => [
        {
          id: Math.max(...prev.map((i) => i.id), 0) + 1,
          email: trimmedEmail,
          name: trimmedName,
          date: new Date().toISOString().split('T')[0],
          status: 'pending',
          code,
        },
        ...prev,
      ])

      setEmail('')
      setName('')
    } catch (err) {
      setError((err as Error).message || 'Failed to create invitation')
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteCode)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  if (!user || user.role !== 'admin') {
    return (
      <Box sx={{ bgcolor: bgColor, color: textColor, padding: '24px', minHeight: '100vh' }}>
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid #ff4d4f`,
            borderRadius: '14px',
            padding: '32px',
            textAlign: 'center',
          }}
        >
          <h2 style={{ margin: '0 0 12px 0', fontSize: '20px', fontWeight: 600, color: '#ff4d4f' }}>
            Access Denied
          </h2>
          <p style={{ margin: 0, fontSize: '14px', color: mutedColor }}>
            Only administrators can access this page.
          </p>
          <button
            onClick={() => navigate('/')}
            style={{
              marginTop: '16px',
              padding: '10px 20px',
              backgroundColor: '#2f7dff',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            Go Back to Dashboard
          </button>
        </Box>
      </Box>
    )
  }

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: '24px', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '8px 12px',
            fontSize: '14px',
            fontWeight: 600,
            backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
            color: textColor,
            border: `1px solid ${borderColor}`,
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = darkMode
              ? '#252b37'
              : '#eff1f6'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#2f7dff'
          }}
          onMouseLeave={(e) => {
            ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = darkMode
              ? '#1d222b'
              : '#f5f6f8'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = borderColor
          }}
        >
          ← Back
        </button>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, letterSpacing: '-0.5px' }}>
          Invite New User
        </h1>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Left Column - Form */}
        <Box>
          <Box
            sx={{
              bgcolor: panelColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '14px',
              padding: '32px',
            }}
          >
            <form
              onSubmit={handleSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isFormValid) {
                  e.preventDefault()
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
            >
              {error && (
                <Box
                  sx={{
                    padding: '14px 16px',
                    backgroundColor: 'rgba(255, 77, 79, 0.1)',
                    border: '1px solid #ff4d4f',
                    borderRadius: '10px',
                    color: '#ff4d4f',
                    fontSize: '14px',
                    fontWeight: 500,
                  }}
                >
                  ⚠️ {error}
                </Box>
              )}

              {success && inviteCode && (
                <Box
                  className="invite-success-message"
                  sx={{
                    padding: '18px',
                    backgroundColor: 'rgba(57, 217, 138, 0.1)',
                    border: '1px solid #39d98a',
                    borderRadius: '10px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 700,
                      marginBottom: '12px',
                      color: '#39d98a',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    ✓ {success}
                  </div>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '8px',
                      marginBottom: '12px',
                    }}
                  >
                    <Box
                      sx={{
                        flex: 1,
                        padding: '14px 16px',
                        backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
                        border: `1px solid ${borderColor}`,
                        borderRadius: '8px',
                        fontFamily: 'monospace',
                        fontSize: '15px',
                        fontWeight: 600,
                        wordBreak: 'break-all',
                        color: textColor,
                        userSelect: 'all',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {inviteCode}
                    </Box>
                    <button
                      type="button"
                      onClick={copyToClipboard}
                      style={{
                        padding: '12px 16px',
                        backgroundColor: copiedCode ? '#39d98a' : '#2f7dff',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '13px',
                        transition: 'background-color 0.2s',
                        whiteSpace: 'nowrap',
                      }}
                      onMouseEnter={(e) => {
                        if (!copiedCode) {
                          ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2563d4'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!copiedCode) {
                          ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2f7dff'
                        }
                      }}
                    >
                      {copiedCode ? '✓ Copied' : '📋 Copy'}
                    </button>
                  </Box>
                  <div style={{ fontSize: '12px', color: mutedColor }}>
                    Share this code with the user. They can accept the invitation at /accept-invite
                  </div>
                </Box>
              )}

              <div>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}
                >
                  <label
                    style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: textColor,
                    }}
                  >
                    User Name
                  </label>
                  {name && isNameValid(name) && (
                    <span style={{ fontSize: '16px', color: '#39d98a' }}>✓</span>
                  )}
                </Box>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    const newName = e.target.value
                    setName(newName)
                    const validation = validateName(newName)
                    setNameError(validation.error)
                  }}
                  placeholder="John Doe"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    fontSize: '15px',
                    backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
                    border: `1px solid ${name && !isNameValid(name) ? '#ff4d4f' : borderColor}`,
                    borderRadius: '10px',
                    color: textColor,
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                    outline: 'none',
                    transition: 'all 0.2s',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor =
                      name && !isNameValid(name) ? '#ff4d4f' : '#2f7dff'
                  }}
                  onBlur={(e) => {
                    const trimmedName = e.currentTarget.value.trim()
                    setName(trimmedName)
                    e.currentTarget.style.borderColor =
                      trimmedName && !isNameValid(trimmedName) ? '#ff4d4f' : borderColor
                  }}
                />
                {name && nameError && (
                  <div style={{ fontSize: '12px', color: '#ff4d4f', marginTop: '6px' }}>
                    {nameError}
                  </div>
                )}
              </div>

              <div>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}
                >
                  <label
                    style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: textColor,
                    }}
                  >
                    Email Address
                  </label>
                  {email && isEmailValid(email) && (
                    <span style={{ fontSize: '16px', color: '#39d98a' }}>✓</span>
                  )}
                </Box>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    const newEmail = e.target.value
                    setEmail(newEmail)
                    const validation = validateEmail(newEmail)
                    setEmailError(validation.error)
                  }}
                  placeholder="user@example.com"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    fontSize: '15px',
                    backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
                    border: `1px solid ${email && !isEmailValid(email) ? '#ff4d4f' : borderColor}`,
                    borderRadius: '10px',
                    color: textColor,
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                    outline: 'none',
                    transition: 'all 0.2s',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor =
                      email && !isEmailValid(email) ? '#ff4d4f' : '#2f7dff'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor =
                      email && !isEmailValid(email) ? '#ff4d4f' : borderColor
                  }}
                />
                {email && emailError && (
                  <div style={{ fontSize: '12px', color: '#ff4d4f', marginTop: '6px' }}>
                    {emailError}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !isFormValid}
                style={{
                  padding: '14px 16px',
                  fontSize: '16px',
                  fontWeight: 700,
                  backgroundColor: isLoading
                    ? '#4a8bff'
                    : !isFormValid
                      ? darkMode
                        ? '#2a2f3a'
                        : '#e5e7eb'
                      : '#4a8bff',
                  color: !isFormValid ? mutedColor : '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: isLoading || !isFormValid ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  marginTop: '8px',
                }}
                onMouseEnter={(e) => {
                  if (!isLoading && isFormValid) {
                    ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#3a7de8'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading && isFormValid) {
                    ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4a8bff'
                  }
                }}
              >
                {isLoading ? '🔄 Creating...' : '✉️ Create Invitation'}
              </button>
            </form>

            <div
              style={{
                marginTop: '28px',
                paddingTop: '20px',
                borderTop: `1px solid ${borderColor}`,
              }}
            >
              <p style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: 700 }}>
                How It Works
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span
                    style={{
                      fontSize: '20px',
                      fontWeight: 700,
                      color: '#2f7dff',
                      minWidth: '28px',
                    }}
                  >
                    ①
                  </span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                      Copy & Share
                    </div>
                    <div style={{ fontSize: '12px', color: mutedColor, marginTop: '2px' }}>
                      Share the invite code with the user
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span
                    style={{
                      fontSize: '20px',
                      fontWeight: 700,
                      color: '#2f7dff',
                      minWidth: '28px',
                    }}
                  >
                    ②
                  </span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                      Visit Link
                    </div>
                    <div style={{ fontSize: '12px', color: mutedColor, marginTop: '2px' }}>
                      User goes to /accept-invite page
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span
                    style={{
                      fontSize: '20px',
                      fontWeight: 700,
                      color: '#2f7dff',
                      minWidth: '28px',
                    }}
                  >
                    ③
                  </span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                      Create Account
                    </div>
                    <div style={{ fontSize: '12px', color: mutedColor, marginTop: '2px' }}>
                      User sets password and joins
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Box>
        </Box>

        {/* Right Column - Invite History */}
        <Box>
          <Box
            sx={{
              bgcolor: panelColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '14px',
              padding: '24px',
              height: 'fit-content',
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 700 }}>
              Recent Invitations
            </h3>

            {inviteHistory.length > 0 && (
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '13px',
                  backgroundColor: darkMode ? '#1d222b' : '#f5f6f8',
                  border: `1px solid ${borderColor}`,
                  borderRadius: '8px',
                  color: textColor,
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                  marginBottom: '16px',
                  outline: 'none',
                  transition: 'all 0.2s',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#2f7dff'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = borderColor
                }}
              />
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {inviteHistory.length === 0 ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: mutedColor }}>
                  <p style={{ margin: 0, fontSize: '13px' }}>No invitations sent yet</p>
                </div>
              ) : filteredHistory.length === 0 ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: mutedColor }}>
                  <p style={{ margin: 0, fontSize: '13px' }}>No matching invitations found</p>
                </div>
              ) : (
                filteredHistory.map((invite) => (
                  <Box
                    key={invite.id}
                    sx={{
                      padding: '14px',
                      backgroundColor: darkMode ? '#1d222b' : '#f8fafb',
                      border: `1px solid ${borderColor}`,
                      borderRadius: '10px',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: '#4a8bff',
                        backgroundColor: darkMode ? '#252b37' : '#f5f7fb',
                        boxShadow: darkMode
                          ? '0 2px 8px rgba(74, 139, 255, 0.15)'
                          : '0 2px 8px rgba(74, 139, 255, 0.1)',
                      },
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'start',
                        gap: '8px',
                        marginBottom: '10px',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                          {invite.name}
                        </div>
                        <div style={{ fontSize: '12px', color: mutedColor, marginTop: '2px' }}>
                          {invite.email}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '4px 8px',
                          borderRadius: '6px',
                          backgroundColor:
                            invite.status === 'accepted'
                              ? 'rgba(57, 217, 138, 0.2)'
                              : 'rgba(255, 176, 32, 0.2)',
                          color: invite.status === 'accepted' ? '#39d98a' : '#ffb020',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {invite.status === 'accepted' ? '✓ Accepted' : '⏳ Pending'}
                      </span>
                    </div>
                    <div style={{ fontSize: '11px', color: mutedColor, marginBottom: '10px' }}>
                      {formatDate(invite.date)}
                    </div>
                    <Box sx={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(invite.code)
                          setCopiedCode(true)
                          setTimeout(() => setCopiedCode(false), 1500)
                        }}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: '#4a8bff',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#3a7de8'
                        }}
                        onMouseLeave={(e) => {
                          ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4a8bff'
                        }}
                      >
                        📋 Copy Code
                      </button>
                      <button
                        onClick={() => setSearchFilter(invite.email)}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: darkMode ? '#252b37' : '#eff1f6',
                          color: textColor,
                          border: `1px solid ${borderColor}`,
                          borderRadius: '6px',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4a8bff'
                          ;(e.currentTarget as HTMLButtonElement).style.color = '#ffffff'
                          ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#4a8bff'
                        }}
                        onMouseLeave={(e) => {
                          ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = darkMode
                            ? '#252b37'
                            : '#eff1f6'
                          ;(e.currentTarget as HTMLButtonElement).style.color = textColor
                          ;(e.currentTarget as HTMLButtonElement).style.borderColor = borderColor
                        }}
                      >
                        ✉️ Resend
                      </button>
                    </Box>
                  </Box>
                ))
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export default AdminRegister
