import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Container } from '@mui/material'
import {
  Activity,
  LogOut,
  MailPlus,
  RefreshCw,
  Search,
  Server,
  Shield,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { api } from '../services/axiosInstance'
import { useDesign } from '../theme/design'
import { Button, SkeletonRows, StatusPill, useToast } from '../shared/ui'

type TabKey = 'users' | 'audit' | 'health'

interface UserRow {
  userID: number
  username: string
  email: string
  fullName: string | null
  role: string
  status: string
}

interface AuditRow {
  logID: number
  userID: number | null
  action: string
  tableName: string | null
  recordID: number | null
  description: string | null
  ipAddress: string | null
  createdAt: string
  username?: string | null
  fullName?: string | null
  actorRole?: string | null
}

interface HealthData {
  status: string
  uptimeSeconds: number
  environment: string
  sseClients: number
  memoryMb: number
  database: {
    connected: boolean
    latencyMs: number
    error: string | null
    pool?: Record<string, number>
  }
}

const ASSIGNABLE_ROLES = [
  'admin',
  'manager',
  'staff',
  'technician',
  'client',
  'dentist',
]

const extractData = <T,>(res: any): T => (res?.data?.data ?? res?.data) as T

const SysAdminPortal: React.FC = () => {
  const { c, fonts } = useDesign()
  const { darkMode, setDarkMode } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { show, toast } = useToast()

  const [tab, setTab] = useState<TabKey>('users')
  const [users, setUsers] = useState<UserRow[]>([])
  const [audits, setAudits] = useState<AuditRow[]>([])
  const [health, setHealth] = useState<HealthData | null>(null)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting, setInviting] = useState(false)
  const [savingUserId, setSavingUserId] = useState<number | null>(null)

  useEffect(() => {
    const role = String(user?.role || '').toLowerCase()
    if (role && role !== 'sysadmin') {
      navigate(role === 'client' || role === 'dentist' ? '/portal' : '/admin', {
        replace: true,
      })
    }
  }, [user?.role, navigate])

  const loadTab = useCallback(
    async (target: TabKey) => {
      setLoading(true)
      try {
        if (target === 'users') {
          const res = await api.get('/users')
          const list = extractData<UserRow[]>(res)
          setUsers(Array.isArray(list) ? list : [])
        } else if (target === 'audit') {
          const res = await api.get('/system/audit?limit=150')
          const list = extractData<AuditRow[]>(res)
          setAudits(Array.isArray(list) ? list : [])
        } else {
          const res = await api.get('/system/health')
          setHealth(extractData<HealthData>(res))
        }
      } catch (err: any) {
        show(
          err?.response?.data?.error?.message ||
            'Failed to load system data.',
          'error',
        )
      } finally {
        setLoading(false)
      }
    },
    [show],
  )

  useEffect(() => {
    loadTab(tab)
  }, [tab, loadTab])

  const handleRoleChange = async (u: UserRow, nextRole: string) => {
    if (u.role === nextRole) return
    setSavingUserId(u.userID)
    try {
      await api.put(`/users/${u.userID}`, { role: nextRole })
      setUsers((prev) =>
        prev.map((row) =>
          row.userID === u.userID ? { ...row, role: nextRole } : row,
        ),
      )
      show(`Updated ${u.email} role to ${nextRole}`, 'success')
    } catch (err: any) {
      show(
        err?.response?.data?.error?.message || 'Failed to update role',
        'error',
      )
    } finally {
      setSavingUserId(null)
    }
  }

  const handleToggleStatus = async (u: UserRow) => {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active'
    setSavingUserId(u.userID)
    try {
      await api.put(`/users/${u.userID}/status`, { status: nextStatus })
      setUsers((prev) =>
        prev.map((row) =>
          row.userID === u.userID ? { ...row, status: nextStatus } : row,
        ),
      )
      show(`${u.email} is now ${nextStatus}`, 'success')
    } catch (err: any) {
      show(
        err?.response?.data?.error?.message || 'Failed to update status',
        'error',
      )
    } finally {
      setSavingUserId(null)
    }
  }

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    setInviting(true)
    try {
      const res = await api.post('/invitations', { email: inviteEmail.trim() })
      const inv = extractData<any>(res)
      show(
        `Invitation created${inv?.token ? ` (code: ${inv.token})` : ''}`,
        'success',
      )
      setInviteEmail('')
    } catch (err: any) {
      show(
        err?.response?.data?.error?.message || 'Failed to send invitation',
        'error',
      )
    } finally {
      setInviting(false)
    }
  }

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.fullName || '').toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    )
  }, [users, search])

  const filteredAudits = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return audits
    return audits.filter(
      (a) =>
        a.action.toLowerCase().includes(q) ||
        (a.tableName || '').toLowerCase().includes(q) ||
        (a.description || '').toLowerCase().includes(q) ||
        (a.username || '').toLowerCase().includes(q),
    )
  }, [audits, search])

  const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = [
    { key: 'users', label: 'Users & Roles', icon: Users },
    { key: 'audit', label: 'Audit Logs', icon: Activity },
    { key: 'health', label: 'System Health', icon: Server },
  ]

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: c.bg,
        color: c.text,
        fontFamily: fonts.body,
      }}
    >
      {toast}
      {/* Header */}
      <Box
        component="header"
        sx={{
          bgcolor: c.surface,
          borderBottom: `1px solid ${c.border}`,
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            py: 1.75,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              component="img"
              src="/hjm-logo.png"
              alt="HJM Dental Laboratory"
              sx={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                objectFit: 'contain',
                bgcolor: '#fff',
                p: 0.5,
                border: `1px solid ${c.border}`,
              }}
            />
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  fontFamily: fonts.display,
                  fontWeight: 800,
                  fontSize: '1.05rem',
                }}
              >
                <Shield size={17} color={c.primary} aria-hidden />
                System Administrator Console
              </Box>
              <Box sx={{ fontSize: '0.82rem', color: c.textMute }}>
                User Governance, Audit Trail &amp; Health (Cases are read-only)
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button variant="secondary" size="md" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? 'Light' : 'Dark'}
            </Button>
            <Button
              variant="secondary"
              size="md"
              icon={<LogOut size={15} aria-hidden />}
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              Sign Out
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 3.5 }}>
        {/* Tab Bar + Search */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            flexWrap: 'wrap',
            mb: 2.5,
          }}
        >
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {tabs.map((t) => {
              const Icon = t.icon
              const active = tab === t.key
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setTab(t.key)
                    setSearch('')
                  }}
                  style={{
                    minHeight: 42,
                    padding: '0 16px',
                    borderRadius: '999px',
                    border: `1px solid ${active ? c.primary : c.border}`,
                    backgroundColor: active ? c.primary : c.surface,
                    color: active ? c.onPrimary : c.textSoft,
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    fontFamily: fonts.body,
                  }}
                >
                  <Icon size={16} aria-hidden />
                  {t.label}
                </button>
              )
            })}
          </Box>

          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {tab !== 'health' && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  bgcolor: c.surface,
                  border: `1px solid ${c.border}`,
                  borderRadius: '10px',
                  px: 1.5,
                  height: 42,
                  minWidth: 240,
                }}
              >
                <Search size={16} color={c.textMute} aria-hidden />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    tab === 'users'
                      ? 'Search user, email, role...'
                      : 'Filter action, table, user...'
                  }
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    color: c.text,
                    fontSize: '0.9rem',
                    fontFamily: fonts.body,
                  }}
                />
              </Box>
            )}
            <Button
              variant="secondary"
              size="md"
              icon={<RefreshCw size={15} aria-hidden />}
              loading={loading}
              onClick={() => loadTab(tab)}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {loading ? (
          <SkeletonRows count={5} />
        ) : (
          <>
        {/* TAB 1: USERS & ROLES */}
        {tab === 'users' && (
          <>
            <Box
              component="form"
              onSubmit={handleSendInvite}
              sx={{
                bgcolor: c.surface,
                border: `1px solid ${c.border}`,
                borderRadius: '16px',
                p: 2,
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                flexWrap: 'wrap',
              }}
            >
              <MailPlus size={18} color={c.primary} aria-hidden />
              <Box sx={{ fontWeight: 700, fontSize: '0.92rem' }}>
                Invite New User:
              </Box>
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@clinic.com"
                style={{
                  flex: '1 1 220px',
                  height: 40,
                  padding: '0 12px',
                  borderRadius: '10px',
                  border: `1px solid ${c.border}`,
                  backgroundColor: c.surfaceAlt,
                  color: c.text,
                  fontSize: '0.9rem',
                  fontFamily: fonts.body,
                }}
              />
              <Button type="submit" variant="primary" size="md" loading={inviting}>
                Send Invitation
              </Button>
            </Box>

            <Box
              sx={{
                bgcolor: c.surface,
                border: `1px solid ${c.border}`,
                borderRadius: '16px',
                overflow: 'hidden',
              }}
            >
              {filteredUsers.map((u) => {
                const isSys = u.role.toLowerCase() === 'sysadmin'
                const busy = savingUserId === u.userID
                return (
                  <Box
                    key={u.userID}
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: '1fr',
                        md: '1.3fr 1.2fr 0.9fr 0.7fr auto',
                      },
                      gap: 1.5,
                      alignItems: 'center',
                      px: 2.5,
                      py: 1.5,
                      borderBottom: `1px solid ${c.border}`,
                      '&:last-of-type': { borderBottom: 'none' },
                    }}
                  >
                    <Box>
                      <Box sx={{ fontWeight: 700, fontSize: '0.94rem' }}>
                        {u.fullName || u.username}
                      </Box>
                      <Box sx={{ fontSize: '0.82rem', color: c.textMute }}>
                        @{u.username}
                      </Box>
                    </Box>

                    <Box sx={{ fontSize: '0.88rem', color: c.textSoft }}>
                      {u.email}
                    </Box>

                    <Box>
                      {isSys ? (
                        <StatusPill tone="primary">sysadmin (locked)</StatusPill>
                      ) : (
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={u.role}
                          disabled={busy}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          style={{
                            height: 38,
                            padding: '0 10px',
                            borderRadius: '8px',
                            border: `1px solid ${c.border}`,
                            backgroundColor: c.surfaceAlt,
                            color: c.text,
                            fontWeight: 600,
                            fontSize: '0.86rem',
                            fontFamily: fonts.body,
                          }}
                        >
                          {ASSIGNABLE_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      )}
                    </Box>

                    <Box>
                      <StatusPill
                        tone={u.status === 'active' ? 'success' : 'danger'}
                      >
                        {u.status}
                      </StatusPill>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: { md: 'flex-end' } }}>
                      {!isSys && (
                        <Button
                          variant={u.status === 'active' ? 'danger' : 'secondary'}
                          size="md"
                          disabled={busy}
                          onClick={() => handleToggleStatus(u)}
                        >
                          {u.status === 'active' ? 'Suspend' : 'Activate'}
                        </Button>
                      )}
                    </Box>
                  </Box>
                )
              })}
              {filteredUsers.length === 0 && (
                <Box sx={{ p: 4, textAlign: 'center', color: c.textMute }}>
                  No users found.
                </Box>
              )}
            </Box>
          </>
        )}

        {/* TAB 2: AUDIT LOGS */}
        {tab === 'audit' && (
          <Box
            sx={{
              bgcolor: c.surface,
              border: `1px solid ${c.border}`,
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          >
            {filteredAudits.map((a) => (
              <Box
                key={a.logID}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: '1fr 0.9fr 1.6fr 0.8fr',
                  },
                  gap: 1.5,
                  alignItems: 'center',
                  px: 2.5,
                  py: 1.5,
                  borderBottom: `1px solid ${c.border}`,
                  '&:last-of-type': { borderBottom: 'none' },
                }}
              >
                <Box>
                  <StatusPill tone="info">{a.action}</StatusPill>
                </Box>
                <Box>
                  <Box sx={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {a.fullName || a.username || 'System'}
                  </Box>
                  <Box sx={{ fontSize: '0.78rem', color: c.textMute }}>
                    {a.actorRole || 'system'} · {a.ipAddress || '—'}
                  </Box>
                </Box>
                <Box sx={{ fontSize: '0.88rem', color: c.text }}>
                  {a.description || `${a.tableName || ''} #${a.recordID || ''}`}
                </Box>
                <Box
                  sx={{
                    fontSize: '0.8rem',
                    color: c.textMute,
                    textAlign: { md: 'right' },
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {new Date(a.createdAt).toLocaleString()}
                </Box>
              </Box>
            ))}
            {filteredAudits.length === 0 && (
              <Box sx={{ p: 4, textAlign: 'center', color: c.textMute }}>
                No audit entries recorded yet. Perform a case or user action to see logs here.
              </Box>
            )}
          </Box>
        )}

        {/* TAB 3: SYSTEM HEALTH */}
        {tab === 'health' && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
              gap: 2,
            }}
          >
            {[
              {
                label: 'API Status',
                value: health?.status?.toUpperCase() || '—',
                sub: health?.environment || '',
              },
              {
                label: 'MySQL Latency',
                value: health?.database?.connected
                  ? `${health.database.latencyMs} ms`
                  : 'DISCONNECTED',
                sub: health?.database?.error || 'SELECT 1 OK',
              },
              {
                label: 'Live SSE Clients',
                value: String(health?.sseClients ?? 0),
                sub: 'Connected portals',
              },
              {
                label: 'Process Memory / Uptime',
                value: `${health?.memoryMb ?? 0} MB`,
                sub: `${health?.uptimeSeconds ?? 0}s uptime`,
              },
            ].map((card) => (
              <Box
                key={card.label}
                sx={{
                  bgcolor: c.surface,
                  border: `1px solid ${c.border}`,
                  borderRadius: '16px',
                  p: 2.5,
                  boxShadow: c.shadow,
                }}
              >
                <Box sx={{ fontSize: '0.82rem', color: c.textMute, mb: 0.75 }}>
                  {card.label}
                </Box>
                <Box
                  sx={{
                    fontFamily: fonts.display,
                    fontSize: '1.45rem',
                    fontWeight: 800,
                    mb: 0.5,
                  }}
                >
                  {card.value}
                </Box>
                <Box sx={{ fontSize: '0.8rem', color: c.textSoft }}>
                  {card.sub}
                </Box>
              </Box>
            ))}
          </Box>
        )}
          </>
        )}
      </Container>
    </Box>
  )
}

export default SysAdminPortal
