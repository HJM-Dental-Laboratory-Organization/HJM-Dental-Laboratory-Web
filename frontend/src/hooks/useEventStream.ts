import { useEffect, useRef } from 'react'
import { api } from '../services/axiosInstance'

/**
 * Subscribes to backend SSE (/api/events/stream) for real-time cross-side updates.
 * Automatically closes on unmount or missing token.
 */
export function useEventStream(onJobOrderEvent: (eventType: string, data: any) => void) {
  const handlerRef = useRef(onJobOrderEvent)
  handlerRef.current = onJobOrderEvent

  useEffect(() => {
    const token =
      localStorage.getItem('hjm_auth_token') ||
      localStorage.getItem('auth_token')
    if (!token) return

    const base = (api.defaults.baseURL || '/api').replace(/\/+$/, '')
    const streamUrl = `${base}/events/stream?token=${encodeURIComponent(token)}`
    const es = new EventSource(streamUrl)

    const handleEvent = (type: string) => (ev: MessageEvent) => {
      try {
        const parsed = ev.data ? JSON.parse(ev.data) : {}
        handlerRef.current(type, parsed)
      } catch {
        handlerRef.current(type, {})
      }
    }

    const onCreated = handleEvent('joborder:created')
    const onUpdated = handleEvent('joborder:updated')

    es.addEventListener('joborder:created', onCreated as EventListener)
    es.addEventListener('joborder:updated', onUpdated as EventListener)

    return () => {
      es.removeEventListener('joborder:created', onCreated as EventListener)
      es.removeEventListener('joborder:updated', onUpdated as EventListener)
      es.close()
    }
  }, [])
}
