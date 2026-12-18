import type { Tone } from '../../theme/design'

export const JOB_ORDER_STATUSES = {
  NEW: 'new',
  NEEDS_REVIEW: 'needs-review',
  IN_PROGRESS: 'in-progress',
  ACCEPTED: 'accepted',
  COMPLETED: 'completed',
  DECLINED: 'declined',
  CANCELLED: 'cancelled',
} as const

export type JobOrderStatusValue =
  (typeof JOB_ORDER_STATUSES)[keyof typeof JOB_ORDER_STATUSES]

const STATUS_META_MAP: Record<string, { tone: Tone; label: string }> = {
  'needs review': { tone: 'warning', label: 'Needs Review' },
  needs_review: { tone: 'warning', label: 'Needs Review' },
  'needs-review': { tone: 'warning', label: 'Needs Review' },
  review: { tone: 'warning', label: 'Needs Review' },
  'pending review': { tone: 'warning', label: 'Needs Review' },
  completed: { tone: 'success', label: 'Completed' },
  complete: { tone: 'success', label: 'Completed' },
  accepted: { tone: 'success', label: 'Completed' },
  ok: { tone: 'success', label: 'Completed' },
  delivered: { tone: 'success', label: 'Completed' },
  declined: { tone: 'danger', label: 'Declined' },
  cancelled: { tone: 'danger', label: 'Declined' },
  canceled: { tone: 'danger', label: 'Declined' },
  err: { tone: 'danger', label: 'Declined' },
  rejected: { tone: 'danger', label: 'Declined' },
  ready: { tone: 'primary', label: 'Ready for pickup' },
  'ready for pickup': { tone: 'primary', label: 'Ready for pickup' },
  'in progress': { tone: 'info', label: 'In progress' },
  'in-progress': { tone: 'info', label: 'In progress' },
  in_progress: { tone: 'info', label: 'In progress' },
  pending: { tone: 'info', label: 'In progress' },
  pend: { tone: 'info', label: 'In progress' },
  processing: { tone: 'info', label: 'In progress' },
}

export function resolveJobOrderStatusMeta(status?: string): {
  tone: Tone
  label: string
} {
  const key = (status || '').toLowerCase().trim()
  return STATUS_META_MAP[key] || { tone: 'info', label: 'New' }
}
