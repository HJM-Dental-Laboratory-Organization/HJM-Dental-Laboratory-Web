import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  LogOut,
  MailPlus,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Server,
  Sun,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { api } from '../services/axiosInstance'
import { useDesign } from '../theme/design'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Button, Card, ConfirmDialog, Pagination, SkeletonRows, StatusPill, useToast } from '../shared/ui'

const PAGE_SIZE = 8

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
  const [page, setPage] = useState(1)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    setPage(1)
  }, [tab, search])
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('hjm_sysadmin_sidebar_collapsed') === 'true'
  })

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      localStorage.setItem('hjm_sysadmin_sidebar_collapsed', String(next))
      return next
    })
  }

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

  const tabs: { key: TabKey; label: string; subtitle: string; icon: React.ElementType }[] = [
    {
      key: 'users',
      label: 'Users & Roles',
      subtitle: 'Manage user accounts, role assignments, and invitations',
      icon: Users,
    },
    {
      key: 'audit',
      label: 'Audit Logs',
      subtitle: 'Track system activity, security events, and record changes',
      icon: Activity,
    },
    {
      key: 'health',
      label: 'System Health',
      subtitle: 'Monitor API uptime, memory usage, and database connectivity',
      icon: Server,
    },
  ]

  const activeTabMeta = tabs.find((t) => t.key === tab) || tabs[0]
  const u = user as any
  const displayName =
    u?.name ||
    u?.fullName ||
    u?.username ||
    (u?.email ? u.email.split('@')[0] : 'System Administrator')
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((w: string) => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'SA'

  const handleLogout = () => {
    setConfirmLogout(false)
    logout()
    navigate('/login')
  }

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        bgcolor: c.bg,
        color: c.text,
        fontFamily: fonts.body,
      }}
    >
      {toast}

      {mobileMenuOpen && (
        <Box
          onClick={() => setMobileMenuOpen(false)}
          sx={{
            position: 'fixed',
            inset: 0,
            bgcolor: 'rgba(0,0,0,0.45)',
            zIndex: 45,
            display: { xs: 'block', md: 'none' },
          }}
        />
      )}

      {/* Floating Left Sidebar (matching Admin Layout) */}
      <Box
        component="aside"
        sx={{
          width: sidebarCollapsed ? 80 : 252,
          minWidth: sidebarCollapsed ? 80 : 252,
          margin: { xs: 0, md: '14px 0 14px 14px' },
          height: { xs: 'calc(100dvh - 28px)', md: 'calc(100dvh - 28px)' },
          position: { xs: 'fixed', md: 'sticky' },
          top: '14px',
          left: { xs: '14px', md: 'auto' },
          bgcolor: c.sidebarBg,
          border: `1px solid ${c.border}`,
          borderRadius: '32px',
          boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)',
          display: { xs: mobileMenuOpen ? 'flex' : 'none', md: 'flex' },
          flexDirection: 'column',
          zIndex: 50,
          transition:
            'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Box
          sx={{
            position: 'relative',
            padding: sidebarCollapsed ? '20px 8px 16px' : '22px 16px 18px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            borderBottom: `1px solid ${c.border}`,
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              position: 'absolute',
              bottom: '-15px',
              right: '-15px',
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              backgroundColor: c.surface,
              border: `1px solid ${c.border}`,
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 60,
              padding: 0,
            }}
          >
            <div
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                backgroundColor: c.primary,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {sidebarCollapsed ? (
                <ChevronRight size={13} strokeWidth={2.5} />
              ) : (
                <ChevronLeft size={13} strokeWidth={2.5} />
              )}
            </div>
          </button>

          <Box
            sx={{
              width: sidebarCollapsed ? 48 : 112,
              height: sidebarCollapsed ? 44 : 74,
              borderRadius: '14px',
              bgcolor: '#FFFFFF',
              p: sidebarCollapsed ? '4px' : '6px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.25s ease',
              flexShrink: 0,
            }}
          >
            <img
              src="/hjm-logo.png"
              alt="HJM Dental Laboratory Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </Box>

          {!sidebarCollapsed && (
            <Box
              sx={{
                mt: '10px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                maxWidth: '100%',
                textAlign: 'center',
              }}
            >
              <Box
                sx={{
                  fontSize: '0.96rem',
                  fontWeight: 800,
                  color: c.text,
                  fontFamily: fonts.display,
                  letterSpacing: '-0.01em',
                  lineHeight: 1.25,
                }}
              >
                HJM Dental Laboratory
              </Box>
              <Box sx={{ fontSize: '0.73rem', color: c.textMute, fontWeight: 500, mt: '3px' }}>
                System Administrator
              </Box>
            </Box>
          )}
        </Box>

        <Box
          sx={{
            flex: 1,
            padding: sidebarCollapsed ? '16px 8px' : '14px 12px',
            overflowY: 'auto',
            overflowX: 'hidden',
          }}
        >
          {!sidebarCollapsed && <div className="hjm-sidebar-section-title">Main</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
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
                    setMobileMenuOpen(false)
                  }}
                  className={`hjm-sidebar-pill-link ${active ? 'active' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}
                  title={sidebarCollapsed ? t.label : undefined}
                  style={{ border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
                >
                  <Icon size={sidebarCollapsed ? 22 : 19} aria-hidden />
                  {!sidebarCollapsed && <span>{t.label}</span>}
                </button>
              )
            })}
          </div>
        </Box>

        {/* User Profile & Sign Out Footer */}
        <Box
          sx={{
            padding: sidebarCollapsed ? '12px 6px' : '14px 16px',
            borderTop: `1px solid ${c.border}`,
            bgcolor: c.surfaceAlt,
            borderRadius: '0 0 32px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between',
            gap: '8px',
            flexShrink: 0,
            overflow: 'hidden',
          }}
        >
          {!sidebarCollapsed ? (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    bgcolor: c.primary,
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {initials}
                </Box>
                <Box sx={{ minWidth: 0, lineHeight: 1.2 }}>
                  <Box
                    sx={{
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      color: c.text,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {displayName}
                  </Box>
                  <Box sx={{ fontSize: '0.72rem', color: c.textMute }}>System Admin</Box>
                </Box>
              </Box>
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                style={{
                  padding: '6px',
                  borderRadius: '6px',
                  border: `1px solid ${c.border}`,
                  background: 'transparent',
                  color: c.textMute,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              style={{
                padding: '8px',
                borderRadius: '8px',
                border: `1px solid ${c.border}`,
                background: 'transparent',
                color: c.textMute,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Sign out"
            >
              <LogOut size={18} />
            </button>
          )}
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px', p: { xs: '16px', md: '24px 32px' } }}>
        {/* Top Utility Bar (matching Admin Layout) */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'auto 1fr auto', md: '1fr auto 1fr' },
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <Box sx={{ display: { xs: 'inline-flex', md: 'none' } }}>
            <button
              type="button"
              className="hjm-icon-pill-btn"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </Box>
          <Box sx={{ display: { xs: 'none', md: 'block' } }} />
          <Box sx={{ width: { xs: '100%', sm: 340, md: 420 }, minWidth: 0 }}>
            {tab !== 'health' && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  bgcolor: c.surface,
                  border: `1px solid ${c.border}`,
                  borderRadius: '999px',
                  px: 2,
                  height: 42,
                  boxShadow: c.shadow,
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
                    fontSize: '0.88rem',
                    fontFamily: fonts.body,
                  }}
                />
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
            <Box
              component="button"
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              sx={{
                minWidth: 42,
                height: 42,
                borderRadius: '999px',
                border: `1px solid ${c.border}`,
                bgcolor: c.surface,
                color: c.textSoft,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: c.shadow,
              }}
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </Box>
          </Box>
        </Box>

        <DashboardHeader
          title={activeTabMeta.label}
          subtitle={activeTabMeta.subtitle}
          action={
            <Button
              variant="secondary"
              size="md"
              icon={<RefreshCw size={15} aria-hidden />}
              loading={loading}
              onClick={() => loadTab(tab)}
            >
              Refresh
            </Button>
          }
        />

        <Box>

        {loading ? (
          <SkeletonRows count={5} variant="users" />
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
                className="hjm-input"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@clinic.com"
                style={{ flex: '1 1 220px' }}
              />
              <Button type="submit" variant="primary" size="md" loading={inviting}>
                Send Invitation
              </Button>
            </Box>

            <Card
              title="User Directory"
              subtitle={`${filteredUsers.length} account${filteredUsers.length === 1 ? '' : 's'} on file`}
              icon={<Users size={18} />}
            >
              {filteredUsers
                .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                .map((u) => {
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
                          className="hjm-input"
                          value={u.role}
                          disabled={busy}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          style={{ height: 38, padding: '0 10px', fontWeight: 600 }}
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
              {filteredUsers.length > PAGE_SIZE && (
                <Box sx={{ pt: 2, borderTop: `1px solid ${c.border}` }}>
                  <Pagination
                    page={page}
                    totalPages={Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE))}
                    totalItems={filteredUsers.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setPage}
                  />
                </Box>
              )}
            </Card>
          </>
        )}

        {/* TAB 2: AUDIT LOGS */}
        {tab === 'audit' && (
          <Card
            title="Audit Trail"
            subtitle={`${filteredAudits.length} recorded event${filteredAudits.length === 1 ? '' : 's'}`}
            icon={<Activity size={18} />}
          >
            {filteredAudits
              .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
              .map((a) => (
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
            {filteredAudits.length > PAGE_SIZE && (
              <Box sx={{ pt: 2, borderTop: `1px solid ${c.border}` }}>
                <Pagination
                  page={page}
                  totalPages={Math.max(1, Math.ceil(filteredAudits.length / PAGE_SIZE))}
                  totalItems={filteredAudits.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setPage}
                />
              </Box>
            )}
          </Card>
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
        </Box>
      </Box>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out"
        message="Are you sure you want to sign out of the System Administrator Console?"
        confirmLabel="Sign out"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </Box>
  )
}

export default SysAdminPortal
