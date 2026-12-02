import React from 'react'
import { Box } from '@mui/material'
import { WifiOff, Save, RotateCcw } from 'lucide-react'
import { useDesign } from '../../theme/design'

export interface DraftBannerProps {
  isOnline: boolean
  restoredFromDraft: boolean
  lastSavedAt: string | null
  pendingSyncCount?: number
  syncing?: boolean
  onDiscard: () => void
}

export const DraftBanner: React.FC<DraftBannerProps> = ({
  isOnline,
  restoredFromDraft,
  lastSavedAt,
  pendingSyncCount = 0,
  syncing = false,
  onDiscard,
}) => {
  const { c } = useDesign()

  if (isOnline && !restoredFromDraft && !lastSavedAt && pendingSyncCount === 0) {
    return null
  }

  const isOffline = !isOnline
  const accent = isOffline ? c.warning : c.primary
  const bg = isOffline ? `${c.warning}18` : `${c.primary}12`

  const message = syncing
    ? `Syncing ${pendingSyncCount} queued case(s) to the server...`
    : isOffline
      ? pendingSyncCount > 0
        ? `Offline — ${pendingSyncCount} case(s) queued and will auto-submit when reconnected.`
        : 'Connection lost — your draft is saved locally. Keep editing and submit once reconnected.'
      : pendingSyncCount > 0
        ? `${pendingSyncCount} queued case(s) waiting to sync.`
        : restoredFromDraft
          ? `Draft restored from your previous session${lastSavedAt ? ` (${lastSavedAt})` : ''}.`
          : `Draft auto-saved locally (${lastSavedAt}).`

  return (
    <Box
      role="status"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px',
        px: '14px',
        py: '10px',
        borderRadius: '10px',
        bgcolor: bg,
        border: `1px solid ${accent}44`,
        color: c.text,
        fontSize: '0.82rem',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
        {isOffline ? (
          <WifiOff size={16} style={{ color: c.warning, flexShrink: 0 }} />
        ) : (
          <Save size={16} style={{ color: c.primary, flexShrink: 0 }} />
        )}
        <span>{message}</span>
      </Box>

      {(restoredFromDraft || lastSavedAt) && (
        <button
          type="button"
          onClick={onDiscard}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '5px 10px',
            minHeight: '32px',
            borderRadius: '8px',
            border: `1px solid ${c.border}`,
            backgroundColor: c.surface,
            color: c.textSoft,
            fontSize: '0.76rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={13} />
          Discard Draft
        </button>
      )}
    </Box>
  )
}

export default DraftBanner
