import React, { useCallback, useState } from 'react'
import { Box, Snackbar, Alert, Dialog, DialogContent, IconButton } from '@mui/material'
import { AlertTriangle, CheckCircle2, Clock, Info, Loader2, XCircle, X, Inbox } from 'lucide-react'
import { useDesign, toneColors, Tone } from '../../theme/design'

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
  const s = (status || '').toLowerCase().trim()
  if (['completed', 'complete', 'accepted', 'ok', 'delivered'].includes(s))
    return { tone: 'success', label: 'Completed' }
  if (['declined', 'cancelled', 'canceled', 'err', 'rejected'].includes(s))
    return { tone: 'danger', label: 'Declined' }
  if (['ready', 'ready for pickup'].includes(s)) return { tone: 'primary', label: 'Ready for pickup' }
  if (['in progress', 'in_progress', 'pending', 'pend', 'processing'].includes(s))
    return { tone: 'warning', label: 'In progress' }
  return { tone: 'info', label: 'New' }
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

  const toast = (
    <Snackbar
      open={state.open}
      autoHideDuration={6000}
      onClose={(_, reason) => {
        if (reason !== 'clickaway') setState((s) => ({ ...s, open: false }))
      }}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        variant="filled"
        severity={state.tone}
        onClose={() => setState((s) => ({ ...s, open: false }))}
        sx={{ fontSize: '1rem', fontWeight: 700, alignItems: 'center', borderRadius: '14px' }}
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
    <Box sx={{ textAlign: 'center', padding: '40px 20px' }}>
      <Box
        aria-hidden
        sx={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          bgcolor: c.sunken,
          color: c.textSoft,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
        }}
      >
        {icon ?? <Inbox size={32} />}
      </Box>
      <Box sx={{ fontFamily: fonts.display, fontSize: '1.3rem', fontWeight: 700, color: c.text }}>
        {title}
      </Box>
      {message && <Box sx={{ color: c.textSoft, marginTop: '6px' }}>{message}</Box>}
      {action && <Box sx={{ marginTop: '18px' }}>{action}</Box>}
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

