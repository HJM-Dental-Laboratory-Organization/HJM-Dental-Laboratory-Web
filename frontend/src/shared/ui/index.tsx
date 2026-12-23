import React, { useCallback, useState } from 'react'
import { Box, Snackbar, Alert, Dialog, DialogContent, IconButton } from '@mui/material'
import { AlertTriangle, CheckCircle2, Clock, Info, Loader2, XCircle, X, Inbox } from 'lucide-react'
import { useDesign, toneColors, Tone } from '../../theme/design'
import { resolveJobOrderStatusMeta } from '../constants/jobOrderStatus'

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'md' | 'lg'
  icon?: React.ReactNode
  loading?: boolean
  fullWidth?: boolean
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'lg',
  icon,
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={`hjm-btn hjm-btn--${variant} ${size === 'md' ? 'hjm-btn--md' : ''} ${
      fullWidth ? 'hjm-btn--full' : ''
    } ${className}`}
    {...rest}
  >
    {loading ? <Loader2 size={20} className="spin-icon" aria-hidden /> : icon}
    {children}
  </button>
)

/* ------------------------------------------------------------------ */
/* Field (label + control + hint/error)                                */
/* ------------------------------------------------------------------ */

export const Field: React.FC<{
  label: string
  htmlFor?: string
  required?: boolean
  hint?: string
  error?: string
  children: React.ReactNode
}> = ({ label, htmlFor, required, hint, error, children }) => (
  <div>
    <label className="hjm-label" htmlFor={htmlFor}>
      {label}
      {required && (
        <span className="req" aria-hidden>
          {' '}
          *
        </span>
      )}
    </label>
    {children}
    {hint && !error && <div className="hjm-hint">{hint}</div>}
    {error && (
      <div className="hjm-error" role="alert">
        {error}
      </div>
    )}
  </div>
)

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

export const Card: React.FC<{
  title?: string
  subtitle?: string
  icon?: React.ReactNode
  /** Shows a numbered badge instead of an icon, for step-by-step forms. */
  step?: number
  tone?: Tone
  action?: React.ReactNode
  padded?: boolean
  children?: React.ReactNode
  sx?: object
}> = ({ title, subtitle, icon, step, tone = 'primary', action, padded = true, children, sx }) => {
  const { c, fonts } = useDesign()
  const t = toneColors(c, tone)
  return (
    <Box
      component="section"
      sx={{
        bgcolor: c.surface,
        border: `1px solid ${c.border}`,
        borderRadius: '20px',
        boxShadow: c.shadow,
        overflow: 'hidden',
        ...sx,
      }}
    >
      {(title || action) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
            padding: '20px 24px',
            borderBottom: `1px solid ${c.border}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
            {(step || icon) && (
              <Box
                aria-hidden
                sx={{
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  borderRadius: '14px',
                  bgcolor: t.bg,
                  color: t.fg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: fonts.display,
                  fontWeight: 800,
                  fontSize: '1.25rem',
                }}
              >
                {step ?? icon}
              </Box>
            )}
            <Box sx={{ minWidth: 0 }}>
              <Box
                component="h2"
                sx={{
                  m: 0,
                  fontFamily: fonts.display,
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  color: c.text,
                  lineHeight: 1.2,
                }}
              >
                {title}
              </Box>
              {subtitle && (
                <Box sx={{ fontSize: '0.92rem', color: c.textSoft, marginTop: '2px' }}>
                  {subtitle}
                </Box>
              )}
            </Box>
          </Box>
          {action}
        </Box>
      )}
      <Box sx={{ padding: padded ? '24px' : 0 }}>{children}</Box>
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Status pill (icon + text + colour, never colour alone)              */
/* ------------------------------------------------------------------ */

const toneIcon: Record<Tone, React.ReactNode> = {
  primary: <Info size={16} aria-hidden />,
  info: <Info size={16} aria-hidden />,
  success: <CheckCircle2 size={16} aria-hidden />,
  warning: <Clock size={16} aria-hidden />,
  danger: <XCircle size={16} aria-hidden />,
  neutral: <Info size={16} aria-hidden />,
}

export const StatusPill: React.FC<{ tone: Tone; children: React.ReactNode }> = ({
  tone,
  children,
}) => {
  const { c } = useDesign()
  const t = toneColors(c, tone)
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 12px',
        borderRadius: '999px',
        bgcolor: t.bg,
        color: t.fg,
        fontSize: '0.85rem',
        fontWeight: 800,
        whiteSpace: 'nowrap',
      }}
    >
      {toneIcon[tone]}
      {children}
    </Box>
  )
}

/** Map any backend/UI status string to a consistent label + tone. */
export function getStatusMeta(status?: string): { tone: Tone; label: string } {
  return resolveJobOrderStatusMeta(status)
}

/* ------------------------------------------------------------------ */
/* Toast feedback                                                      */
/* ------------------------------------------------------------------ */

type ToastTone = 'success' | 'info' | 'warning' | 'error'

export function useToast() {
  const [state, setState] = useState<{ open: boolean; message: string; tone: ToastTone }>({
    open: false,
    message: '',
    tone: 'success',
  })

  const show = useCallback((message: string, tone: ToastTone = 'success') => {
    setState({ open: true, message, tone })
  }, [])

  React.useEffect(() => {
    if (!state.open) return
    const timer = window.setTimeout(() => {
      setState((s) => ({ ...s, open: false }))
    }, 3500)
    return () => window.clearTimeout(timer)
  }, [state.open, state.message, state.tone])

  const toast = (
    <Snackbar
      open={state.open}
      autoHideDuration={3500}
      onClose={(_, reason) => {
        if (reason !== 'clickaway') setState((s) => ({ ...s, open: false }))
      }}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{ top: '76px !important', right: '24px !important', zIndex: 9999 }}
    >
      <Alert
        variant="filled"
        severity={state.tone}
        onClose={() => setState((s) => ({ ...s, open: false }))}
        sx={{
          fontSize: '0.92rem',
          fontWeight: 600,
          alignItems: 'center',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
        }}
      >
        {state.message}
      </Alert>
    </Snackbar>
  )

  return { show, toast }
}

/* ------------------------------------------------------------------ */
/* Confirm dialog                                                      */
/* ------------------------------------------------------------------ */

export const ConfirmDialog: React.FC<{
  open: boolean
  title: string
  message: React.ReactNode
  confirmLabel: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}> = ({ open, title, message, confirmLabel, cancelLabel = 'No, go back', danger, onConfirm, onCancel }) => {
  const { c, fonts } = useDesign()
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: '22px', backgroundImage: 'none' } }}
    >
      <DialogContent sx={{ padding: '28px' }}>
        <Box
          aria-hidden
          sx={{
            width: 56,
            height: 56,
            borderRadius: '16px',
            bgcolor: danger ? c.dangerSoft : c.primarySoft,
            color: danger ? c.danger : c.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
          }}
        >
          <AlertTriangle size={28} />
        </Box>
        <Box
          component="h2"
          sx={{ m: 0, fontFamily: fonts.display, fontSize: '1.5rem', color: c.text }}
        >
          {title}
        </Box>
        <Box sx={{ marginTop: '10px', fontSize: '1.05rem', color: c.textSoft, lineHeight: 1.5 }}>
          {message}
        </Box>
        <Box sx={{ display: 'flex', gap: '12px', marginTop: '26px', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={onCancel} style={{ flex: 1 }}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} style={{ flex: 1 }}>
            {confirmLabel}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

/* ------------------------------------------------------------------ */
/* Modal shell (forms in dialogs)                                      */
/* ------------------------------------------------------------------ */

export const Modal: React.FC<{
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  children: React.ReactNode
  footer?: React.ReactNode
}> = ({ open, title, subtitle, onClose, children, footer }) => {
  const { c, fonts } = useDesign()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: '22px', backgroundImage: 'none' } }}
    >
      <Box sx={{ padding: '24px 28px 8px', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
        <Box>
          <Box component="h2" sx={{ m: 0, fontFamily: fonts.display, fontSize: '1.5rem', color: c.text }}>
            {title}
          </Box>
          {subtitle && <Box sx={{ color: c.textSoft, marginTop: '4px' }}>{subtitle}</Box>}
        </Box>
        <IconButton aria-label="Close dialog" onClick={onClose} sx={{ alignSelf: 'flex-start', color: c.text }}>
          <X size={24} />
        </IconButton>
      </Box>
      <DialogContent sx={{ padding: '16px 28px' }}>{children}</DialogContent>
      {footer && (
        <Box sx={{ padding: '8px 28px 28px', display: 'flex', gap: '12px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {footer}
        </Box>
      )}
    </Dialog>
  )
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

export const EmptyState: React.FC<{
  title: string
  message?: string
  icon?: React.ReactNode
  action?: React.ReactNode
}> = ({ title, message, icon, action }) => {
  const { c, fonts } = useDesign()
  return (
    <Box sx={{ textAlign: 'center', padding: '42px 20px' }}>
      <Box
        aria-hidden
        sx={{
          width: 48,
          height: 48,
          borderRadius: '12px',
          bgcolor: c.surfaceAlt,
          color: c.textMute,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 12px',
        }}
      >
        {icon ?? <Inbox size={26} />}
      </Box>
      <Box sx={{ fontFamily: fonts.display, fontSize: '1rem', fontWeight: 700, color: c.text }}>
        {title}
      </Box>
      {message && (
        <Box sx={{ fontSize: '0.86rem', color: c.textMute, marginTop: '4px' }}>
          {message}
        </Box>
      )}
      {action && <Box sx={{ marginTop: '16px' }}>{action}</Box>}
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Section label                                                       */
/* ------------------------------------------------------------------ */

export const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { c } = useDesign()
  return (
    <Box
      component="h2"
      sx={{
        m: 0,
        marginBottom: '14px',
        fontFamily: 'var(--font-body)',
        fontSize: '0.82rem',
        fontWeight: 800,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: c.textMute,
      }}
    >
      {children}
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Modular Table Pagination (Shared across In-Cases, Out-Cases, etc.) */
/* ------------------------------------------------------------------ */

export interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (newPage: number) => void
  disabled?: boolean
  totalItems?: number
  pageSize?: number
  itemLabel?: string
  className?: string
}

export const getTruncatedPageNumbers = (current: number, total: number): (number | 'ellipsis')[] => {
  if (total <= 0) return []
  if (total <= 4) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const safeCurrent = Math.max(1, Math.min(current, total))

  // When on the first 3 pages: 1, 2, 3, ..., last
  if (safeCurrent <= 3) {
    return [1, 2, 3, 'ellipsis', total]
  }

  // When on the last pages: 1, ..., (total - 2), (total - 1), total
  if (safeCurrent >= total - 2) {
    return [1, 'ellipsis', total - 2, total - 1, total]
  }

  // When in the middle: 1, ..., current, ..., total
  return [1, 'ellipsis', safeCurrent, 'ellipsis', total]
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  onPageChange,
  disabled = false,
  totalItems,
  pageSize,
  itemLabel = 'records',
  className = '',
}) => {
  const { c } = useDesign()
  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages))
  const pageNumbers = getTruncatedPageNumbers(safePage, totalPages)

  const hasRange = typeof totalItems === 'number' && typeof pageSize === 'number'
  const startIndex = hasRange ? (safePage - 1) * pageSize : 0
  const endIndex = hasRange ? Math.min(startIndex + pageSize, totalItems) : 0

  return (
    <Box
      className={className}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: hasRange ? 'space-between' : 'flex-end',
        padding: '14px 20px',
        borderTop: `1px solid ${c.border}`,
        bgcolor: c.surface,
        fontSize: '0.85rem',
        color: c.textMute,
        flexWrap: 'wrap',
        gap: '12px',
      }}
    >
      {/* Range Summary on the Left */}
      {hasRange && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>Showing</span>
          <strong style={{ color: c.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {totalItems === 0 ? 0 : startIndex + 1}
          </strong>
          <span>to</span>
          <strong style={{ color: c.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {endIndex}
          </strong>
          <span>of</span>
          <strong style={{ color: c.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {totalItems}
          </strong>
          <span>{itemLabel}</span>
        </Box>
      )}

      {/* Numbered Controls on the Right */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          {/* Previous Page Button */}
          <button
            type="button"
            disabled={disabled || safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            aria-label="Previous page"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              height: 34,
              padding: '0 10px',
              borderRadius: '7px',
              border: `1px solid ${c.border}`,
              backgroundColor: c.surfaceAlt,
              color: safePage <= 1 ? c.textMute : c.text,
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: safePage <= 1 || disabled ? 'not-allowed' : 'pointer',
              opacity: safePage <= 1 || disabled ? 0.4 : 1,
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
              transition: 'all 0.15s ease',
            }}
          >
            ← Prev
          </button>

          {/* Number Buttons & Ellipsis */}
          {pageNumbers.map((p, idx) => {
            if (p === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 24,
                    height: 34,
                    color: c.textMute,
                    fontSize: '0.86rem',
                    userSelect: 'none',
                  }}
                >
                  …
                </span>
              )
            }

            const isActive = p === safePage
            return (
              <button
                key={`page-${p}`}
                type="button"
                disabled={disabled}
                onClick={() => onPageChange(p)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={`Page ${p}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 34,
                  height: 34,
                  padding: '0 6px',
                  borderRadius: '7px',
                  border: `1.5px solid ${isActive ? c.primary : c.border}`,
                  backgroundColor: isActive ? c.primary : c.surfaceAlt,
                  color: isActive ? '#FFFFFF' : c.text,
                  fontWeight: isActive ? 800 : 600,
                  fontSize: '0.86rem',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  boxShadow: isActive
                    ? '0 2px 6px rgba(13, 148, 136, 0.35)'
                    : '0 1px 2px rgba(15, 23, 42, 0.04)',
                  transition: 'all 0.15s ease',
                }}
              >
                {p}
              </button>
            )
          })}

          {/* Next Page Button */}
          <button
            type="button"
            disabled={disabled || safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            aria-label="Next page"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              height: 34,
              padding: '0 10px',
              borderRadius: '7px',
              border: `1px solid ${c.border}`,
              backgroundColor: c.surfaceAlt,
              color: safePage >= totalPages ? c.textMute : c.text,
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: safePage >= totalPages || disabled ? 'not-allowed' : 'pointer',
              opacity: safePage >= totalPages || disabled ? 0.4 : 1,
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
              transition: 'all 0.15s ease',
            }}
          >
            Next →
          </button>
        </Box>
      )}
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* SkeletonRows (Doherty Threshold <400ms feedback)                    */
/* ------------------------------------------------------------------ */

type SkeletonVariant = 'recent' | 'cases' | 'dispatch' | 'soa' | 'clinics' | 'users' | 'due'

const SKELETON_GRIDS: Record<SkeletonVariant, { xs: string; md: string; headers: string[] }> = {
  recent: {
    xs: '1.5fr 0.8fr 0.6fr',
    md: '1.6fr 0.8fr 0.6fr',
    headers: ['45%', '50%', '48%'],
  },
  cases: {
    xs: '1.4fr 1fr 0.7fr',
    md: '1.2fr 1.2fr 0.8fr 0.8fr 0.6fr',
    headers: ['45%', '55%', '50%', '48%', '45%'],
  },
  due: {
    xs: '1.2fr 1fr 0.7fr',
    md: '0.8fr 1.3fr 0.9fr 0.8fr 0.7fr 0.7fr',
    headers: ['45%', '52%', '48%', '50%', '48%', '45%'],
  },
  dispatch: {
    xs: '1.4fr 1fr 0.7fr',
    md: '1.3fr 1.1fr 0.8fr 0.8fr',
    headers: ['50%', '52%', '48%', '55%'],
  },
  soa: {
    xs: '1.2fr 1fr 0.8fr',
    md: '0.9fr 1.4fr 0.7fr 0.7fr 0.7fr',
    headers: ['55%', '48%', '50%', '45%', '50%'],
  },
  clinics: {
    xs: '1.4fr 1fr 0.6fr',
    md: '1.3fr 1.2fr 0.9fr 0.6fr',
    headers: ['50%', '48%', '52%', '45%'],
  },
  users: {
    xs: '1.5fr 0.8fr 0.6fr',
    md: '1.5fr 0.8fr 0.7fr 0.7fr',
    headers: ['45%', '48%', '48%', '50%'],
  },
}

export const SkeletonRows: React.FC<{
  count?: number
  embedded?: boolean
  hideHeader?: boolean
  variant?: SkeletonVariant
}> = ({ count = 4, embedded = false, hideHeader, variant = 'dispatch' }) => {
  const { c } = useDesign()
  const grid = SKELETON_GRIDS[variant]
  const showHeader = !(hideHeader ?? embedded)
  const barSx = {
    bgcolor: c.sunken,
    borderRadius: '6px',
    animation: 'hjmSkelPulse 1.4s ease-in-out infinite',
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  }

  return (
    <Box
      aria-busy="true"
      aria-label="Loading content"
      sx={{
        '@keyframes hjmSkelPulse': {
          '0%, 100%': { opacity: 0.9 },
          '50%': { opacity: 0.45 },
        },
        ...(embedded
          ? {}
          : {
              bgcolor: c.surface,
              border: `1px solid ${c.border}`,
              borderRadius: '16px',
              boxShadow: c.shadow,
              overflow: 'hidden',
            }),
      }}
    >
      {showHeader && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: grid.xs, md: grid.md },
            gap: 2,
            px: 2.5,
            py: 1.5,
            bgcolor: c.surfaceAlt,
            borderBottom: `1px solid ${c.border}`,
          }}
        >
          {grid.headers.map((w, idx) => (
            <Box
              key={idx}
              sx={{
                ...barSx,
                height: 10,
                width: w,
                ml: idx === grid.headers.length - 1 ? 'auto' : 0,
                display: idx >= 3 ? { xs: 'none', md: 'block' } : 'block',
              }}
            />
          ))}
        </Box>
      )}

      {Array.from({ length: count }).map((_, i) => (
        <Box
          key={i}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: grid.xs, md: grid.md },
            gap: 2,
            px: 2.5,
            py: 2,
            alignItems: 'center',
            borderBottom: i === count - 1 ? 'none' : `1px solid ${c.border}`,
          }}
        >
          {variant === 'users' || variant === 'clinics' ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  ...barSx,
                  width: 34,
                  height: 34,
                  borderRadius: variant === 'users' ? '50%' : '10px',
                  flexShrink: 0,
                }}
              />
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                <Box sx={{ ...barSx, height: 13, width: '64%' }} />
                <Box sx={{ ...barSx, height: 10, width: '46%', opacity: 0.65 }} />
              </Box>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
              <Box sx={{ ...barSx, height: 14, width: i % 2 === 0 ? '68%' : '56%' }} />
              <Box sx={{ ...barSx, height: 10, width: '42%', opacity: 0.65 }} />
            </Box>
          )}

          {variant === 'recent' ? (
            <>
              <Box sx={{ ...barSx, height: 24, width: 84, borderRadius: '999px' }} />
              <Box sx={{ ...barSx, height: 30, width: 82, borderRadius: '8px', ml: 'auto' }} />
            </>
          ) : variant === 'due' ? (
            <>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                <Box sx={{ ...barSx, height: 13, width: '70%' }} />
                <Box sx={{ ...barSx, height: 10, width: '45%', opacity: 0.65 }} />
              </Box>
              <Box sx={{ ...barSx, height: 24, width: 82, borderRadius: '999px' }} />
              <Box sx={{ ...barSx, height: 13, width: 72, display: { xs: 'none', md: 'block' } }} />
              <Box sx={{ ...barSx, height: 24, width: 74, borderRadius: '999px', display: { xs: 'none', md: 'block' } }} />
              <Box sx={{ ...barSx, height: 30, width: 86, borderRadius: '8px', ml: 'auto', display: { xs: 'none', md: 'block' } }} />
            </>
          ) : variant === 'soa' ? (
            <>
              <Box sx={{ ...barSx, height: 13, width: '75%' }} />
              <Box sx={{ ...barSx, height: 14, width: 64, ml: 'auto' }} />
              <Box sx={{ ...barSx, height: 14, width: 64, ml: 'auto', display: { xs: 'none', md: 'block' } }} />
              <Box sx={{ ...barSx, height: 14, width: 70, ml: 'auto', display: { xs: 'none', md: 'block' } }} />
            </>
          ) : variant === 'cases' ? (
            <>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                <Box sx={{ ...barSx, height: 13, width: '72%' }} />
                <Box sx={{ ...barSx, height: 10, width: '45%', opacity: 0.65 }} />
              </Box>
              <Box sx={{ ...barSx, height: 13, width: 76 }} />
              <Box sx={{ ...barSx, height: 24, width: 84, borderRadius: '999px', display: { xs: 'none', md: 'block' } }} />
              <Box sx={{ ...barSx, height: 30, width: 72, borderRadius: '8px', ml: 'auto', display: { xs: 'none', md: 'block' } }} />
            </>
          ) : variant === 'clinics' ? (
            <>
              <Box sx={{ ...barSx, height: 13, width: '74%' }} />
              <Box sx={{ ...barSx, height: 13, width: '65%' }} />
              <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, ml: 'auto' }}>
                <Box sx={{ ...barSx, height: 32, width: 32, borderRadius: '8px' }} />
                <Box sx={{ ...barSx, height: 32, width: 32, borderRadius: '8px' }} />
              </Box>
            </>
          ) : (
            <>
              <Box sx={{ ...barSx, height: 13, width: i % 2 === 0 ? '70%' : '58%' }} />
              <Box sx={{ ...barSx, height: 24, width: 84, borderRadius: '999px' }} />
              <Box sx={{ ...barSx, height: 32, width: 92, borderRadius: '8px', ml: 'auto', display: { xs: 'none', md: 'block' } }} />
            </>
          )}
        </Box>
      ))}
    </Box>
  )
}

