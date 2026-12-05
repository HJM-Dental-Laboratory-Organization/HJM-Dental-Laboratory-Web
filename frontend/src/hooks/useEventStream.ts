import { useEffect, useRef } from 'react'
import { api } from '../services/axiosInstance'

const STREAM_EVENTS = [
  'joborder:created',
  'joborder:updated',
  'pickup:created',
  'pickup:updated',
  'pickup:deleted',
]

/**
 * Subscribes to backend SSE (/api/events/stream) using a short-lived
 * one-time stream ticket so JWTs never appear in query strings or logs.
 */
export function useEventStream(
  onJobOrderEvent: (eventType: string, data: any) => void,
) {
  const handlerRef = useRef(onJobOrderEvent)
  handlerRef.current = onJobOrderEvent

  useEffect(() => {
    const token =
      localStorage.getItem('hjm_auth_token') ||
      localStorage.getItem('auth_token')
    if (!token) return

    let disposed = false
    let es: EventSource | null = null
    const listeners: Array<{ evt: string; fn: EventListener }> = []

    const handleEvent = (type: string) => (ev: MessageEvent) => {
      try {
        const parsed = ev.data ? JSON.parse(ev.data) : {}
        handlerRef.current(type, parsed)
      } catch {
        handlerRef.current(type, {})
      }
    }

    const connect = async () => {
      try {
        const res = await api.post('/events/ticket')
        const ticket = res.data?.data?.ticket || res.data?.ticket
        if (!ticket || disposed) return

        const base = (api.defaults.baseURL || '/api').replace(/\/+$/, '')
        es = new EventSource(
          `${base}/events/stream?ticket=${encodeURIComponent(ticket)}`,
        )

        STREAM_EVENTS.forEach((evt) => {
          const fn = handleEvent(evt) as EventListener
          es?.addEventListener(evt, fn)
          listeners.push({ evt, fn })
        })
      } catch {
        // Non-blocking: polling/refetch still works if SSE ticket fails
      }
    }

    connect()

    return () => {
      disposed = true
      if (es) {
        listeners.forEach(({ evt, fn }) => es?.removeEventListener(evt, fn))
        es.close()
      }
    }
  }, [])
}
