import React, { useEffect, useRef } from 'react'
import { useOnlineStatus } from '../hooks'
import { useToast } from '../ui'

export const NetworkStatusToast: React.FC = () => {
  const isOnline = useOnlineStatus()
  const { show, toast } = useToast()
  const prevOnline = useRef<boolean | null>(null)

  useEffect(() => {
    if (prevOnline.current === null) {
      prevOnline.current = isOnline
      if (!isOnline) {
        show(
          'You are offline — drafts are saved locally and queued submissions will auto-sync.',
          'warning'
        )
      }
      return
    }

    if (prevOnline.current && !isOnline) {
      show(
        'Connection lost — you are offline. Drafts are saved locally.',
        'warning'
      )
    } else if (!prevOnline.current && isOnline) {
      show('Back online — connection restored.', 'success')
    }

    prevOnline.current = isOnline
  }, [isOnline, show])

  return toast
}

export default NetworkStatusToast
