import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import { useAuth } from '../context/AuthContext'
import { useDesign } from '../theme/design'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Card, Field, Button, StatusPill, useToast } from '../shared/ui'
import {
  UserPlus,
  Users,
  Copy,
  Check,
  Send,
  Search,
  RefreshCw,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react'

interface InvitationRecord {
  id: number
  email: string
  name: string
  date: string
  status: 'accepted' | 'pending'
  code: string
}

const INITIAL_INVITATIONS: InvitationRecord[] = [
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
]

const AdminRegister: React.FC = () => {
  const navigate = useNavigate()
  const { adminRegister, user } = useAuth()
  const { c } = useDesign()
  const { show, toast } = useToast()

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
  const [inviteHistory, setInviteHistory] = useState<InvitationRecord[]>(INITIAL_INVITATIONS)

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
    if (!emailValue.trim()) return { isValid: false, error: '' }
    if (emailValue.includes('@@') || !emailValue.includes('@')) {
      return { isValid: false, error: 'Invalid email address format' }
    }
    const [username, domain] = emailValue.split('@')
    if (!username || username.length < 3) {
      return { isValid: false, error: 'Email username must be at least 3 characters' }
    }
    if (!domain || !domain.includes('.')) {
      return { isValid: false, error: 'Invalid email domain format' }
    }
    return { isValid: true, error: '' }
  }

  const validateName = (nameValue: string): { isValid: boolean; error: string } => {
    const trimmed = nameValue.trim()
    if (!trimmed) return { isValid: false, error: '' }
    if (trimmed.length < 2) {
      return { isValid: false, error: 'Name must be at least 2 characters' }
    }
    if (trimmed.length > 50) {
      return { isValid: false, error: 'Name cannot exceed 50 characters' }
    }
    return { isValid: true, error: '' }
  }

  const isNameValid = (nameValue: string) => validateName(nameValue).isValid
  const isEmailValid = (emailValue: string) => validateEmail(emailValue).isValid
  const isFormValid =
    name.trim() !== '' && isNameValid(name) && email.trim() !== '' && isEmailValid(email)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isFormValid) {
      setError('Please provide a valid staff name and email address')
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

    setIsLoading(true)
    try {
      const code = await adminRegister(trimmedEmail, trimmedName)
      setInviteCode(code)
      setSuccess(`Invitation code generated for ${trimmedName}`)
      show(`Invitation created for ${trimmedEmail}`, 'success')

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
      const msg = (err as Error).message || 'Failed to create invitation'
      setError(msg)
      show(msg, 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = (codeToCopy: string) => {
    navigator.clipboard.writeText(codeToCopy)
    setCopiedCode(true)
    show('Invitation code copied to clipboard!', 'success')
    setTimeout(() => setCopiedCode(false), 2000)
  }

  if (!user || user.role !== 'admin') {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
        <Box
          sx={{
            maxWidth: 480,
            width: '100%',
            p: 4,
            bgcolor: c.surface,
            border: `1px solid ${c.border}`,
            borderRadius: '16px',
            textAlign: 'center',
            boxShadow: c.shadow,
          }}
        >
          <ShieldAlert size={44} style={{ color: c.danger, margin: '0 auto 16px' }} />
          <h2 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 700, color: c.text }}>
            Access Restricted
          </h2>
          <p style={{ margin: '0 0 20px', fontSize: '0.88rem', color: c.textMute }}>
            Only system administrators have permission to manage staff members and send invitations.
          </p>
          <Button variant="primary" onClick={() => navigate('/')}>
            Return to Dashboard
          </Button>
        </Box>
      </Box>
    )
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {toast}

      {/* Standardized Header with Exit Button */}
      <DashboardHeader
        title="Staff Management"
        subtitle="Invite new laboratory technicians and staff members, generate invite keys, and monitor onboarding status"
        action={
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={16} />
            <span>Exit</span>
          </Button>
        }
      />

      {/* Main 2-Column Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1.05fr 1.15fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        {/* Left Column: Send Staff Invitation Form */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card
            title="Invite Staff Member"
            subtitle="Send a secure invitation code to grant a laboratory technician or staff member access"
            icon={<UserPlus size={20} />}
          >
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {error && (
                <Box
                  sx={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    bgcolor: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: c.danger,
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  }}
                >
                  {error}
                </Box>
              )}

              {/* Newly Generated Code Banner */}
              {success && inviteCode && (
                <Box
                  sx={{
                    padding: '16px',
                    borderRadius: '12px',
                    bgcolor: 'rgba(13, 148, 136, 0.08)',
                    border: `1.5px solid ${c.primary}`,
                  }}
                >
                  <Box
                    sx={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: c.primary,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      mb: 1.5,
                    }}
                  >
                    <Check size={16} />
                    {success}
                  </Box>

                  <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Box
                      sx={{
                        flex: 1,
                        padding: '10px 14px',
                        bgcolor: c.surface,
                        border: `1px solid ${c.border}`,
                        borderRadius: '8px',
                        fontFamily: 'monospace',
                        fontSize: '0.98rem',
                        fontWeight: 700,
                        color: c.text,
                        userSelect: 'all',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {inviteCode}
                    </Box>
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      onClick={() => copyToClipboard(inviteCode)}
                    >
                      {copiedCode ? <Check size={15} /> : <Copy size={15} />}
                      <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                    </Button>
                  </Box>

                  <Box sx={{ fontSize: '0.78rem', color: c.textMute, mt: 1.5 }}>
                    Share this registration key with the new staff member. They can join at <code>/accept-invite</code>.
                  </Box>
                </Box>
              )}

              <Field
                label="Full Name"
                required
                htmlFor="invite-name"
                error={name ? nameError : undefined}
                hint="Technician or staff full name"
              >
                <input
                  id="invite-name"
                  type="text"
                  className="hjm-input"
                  required
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value
                    setName(val)
                    setNameError(validateName(val).error)
                  }}
                  placeholder="e.g. Maria Santos"
                />
              </Field>

              <Field
                label="Work Email Address"
                required
                htmlFor="invite-email"
                error={email ? emailError : undefined}
                hint="Credentials will be associated with this address"
              >
                <input
                  id="invite-email"
                  type="email"
                  className="hjm-input"
                  required
                  value={email}
                  onChange={(e) => {
                    const val = e.target.value
                    setEmail(val)
                    setEmailError(validateEmail(val).error)
                  }}
                  placeholder="e.g. msantos@hjmdental.com"
                />
              </Field>

              <Box sx={{ mt: 1 }}>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isLoading || !isFormValid}
                >
                  {isLoading ? <RefreshCw size={16} className="spin-icon" /> : <Send size={16} />}
                  <span>{isLoading ? 'Generating Invitation…' : 'Generate Staff Invitation'}</span>
                </Button>
              </Box>
            </form>
          </Card>

          {/* Onboarding Flow Explanation Card */}
          <Card
            title="How Staff Onboarding Works"
            subtitle="The 3-step credential setup process for new laboratory users"
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'start' }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    bgcolor: c.primarySoft,
                    color: c.primary,
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  1
                </Box>
                <Box>
                  <Box sx={{ fontSize: '0.88rem', fontWeight: 700, color: c.text }}>
                    Generate & Share Key
                  </Box>
                  <Box sx={{ fontSize: '0.8rem', color: c.textMute, mt: '2px' }}>
                    Generate the secure single-use invitation key above and share it with the staff member.
                  </Box>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, alignItems: 'start' }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    bgcolor: c.primarySoft,
                    color: c.primary,
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  2
                </Box>
                <Box>
                  <Box sx={{ fontSize: '0.88rem', fontWeight: 700, color: c.text }}>
                    Open Activation Portal
                  </Box>
                  <Box sx={{ fontSize: '0.8rem', color: c.textMute, mt: '2px' }}>
                    Staff member visits the portal invitation redemption page (<code>/accept-invite</code>).
                  </Box>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, alignItems: 'start' }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    bgcolor: c.primarySoft,
                    color: c.primary,
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  3
                </Box>
                <Box>
                  <Box sx={{ fontSize: '0.88rem', fontWeight: 700, color: c.text }}>
                    Set Password & Start
                  </Box>
                  <Box sx={{ fontSize: '0.8rem', color: c.textMute, mt: '2px' }}>
                    They set their personal password and immediately gain authorized access to laboratory queues.
                  </Box>
                </Box>
              </Box>
            </Box>
          </Card>
        </Box>

        {/* Right Column: Invitation History & Status */}
        <Box>
          <Card
            title="Invitation History"
            subtitle="Track dispatched onboarding keys and activation status"
            icon={<Users size={20} />}
          >
            {/* Search filter input */}
            <Box sx={{ position: 'relative', mb: 2.5 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: c.textMute,
                  pointerEvents: 'none',
                }}
              />
              <input
                type="search"
                className="hjm-input"
                placeholder="Search staff by name or email…"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                style={{ paddingLeft: 38, height: 38, fontSize: '0.86rem', width: '100%' }}
              />
            </Box>

            {/* List of invitations */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {filteredHistory.length === 0 ? (
                <Box
                  sx={{
                    padding: 4,
                    textAlign: 'center',
                    color: c.textMute,
                    bgcolor: c.surfaceAlt,
                    borderRadius: '12px',
                    border: `1px dashed ${c.border}`,
                  }}
                >
                  <p style={{ margin: 0, fontSize: '0.86rem' }}>
                    {searchFilter ? 'No matching staff invitations found' : 'No staff invitations generated yet'}
                  </p>
                </Box>
              ) : (
                filteredHistory.map((invite) => {
                  const isAccepted = invite.status === 'accepted'
                  return (
                    <Box
                      key={invite.id}
                      sx={{
                        padding: '16px',
                        bgcolor: c.surfaceAlt,
                        border: `1px solid ${c.border}`,
                        borderRadius: '12px',
                        transition: 'all 0.15s ease',
                        '&:hover': {
                          borderColor: c.primary,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 1.5,
                          mb: 1.5,
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Box
                            sx={{
                              fontSize: '0.92rem',
                              fontWeight: 700,
                              color: c.text,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {invite.name}
                          </Box>
                          <Box
                            sx={{
                              fontSize: '0.8rem',
                              color: c.textMute,
                              mt: '2px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {invite.email}
                          </Box>
                        </Box>

                        <StatusPill tone={isAccepted ? 'success' : 'warning'}>
                          {isAccepted ? 'Accepted' : 'Pending'}
                        </StatusPill>
                      </Box>

                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.78rem',
                          color: c.textMute,
                          pt: 1.5,
                          borderTop: `1px solid ${c.border}`,
                          flexWrap: 'wrap',
                          gap: 1,
                        }}
                      >
                        <span>Issued: {formatDate(invite.date)}</span>

                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            type="button"
                            variant="secondary"
                            size="md"
                            onClick={() => copyToClipboard(invite.code)}
                            title="Copy invitation key"
                          >
                            <Copy size={13} />
                            <span>Copy Key</span>
                          </Button>

                          {!isAccepted && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="md"
                              onClick={() => {
                                show(`Resent onboarding link for ${invite.email}`, 'info')
                              }}
                              title="Resend invitation"
                            >
                              <RefreshCw size={13} />
                              <span>Resend</span>
                            </Button>
                          )}
                        </Box>
                      </Box>
                    </Box>
                  )
                })
              )}
            </Box>
          </Card>
        </Box>
      </Box>
    </Box>
  )
}

export default AdminRegister
