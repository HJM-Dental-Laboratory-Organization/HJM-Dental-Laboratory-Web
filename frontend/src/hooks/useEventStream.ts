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

    const STREAM_EVENTS = [
      'joborder:created',
      'joborder:updated',
      'pickup:created',
      'pickup:updated',
      'pickup:deleted',
    ]

    const listeners = STREAM_EVENTS.map((evt) => {
      const fn = handleEvent(evt) as EventListener
      es.addEventListener(evt, fn)
      return { evt, fn }
    })

    return () => {
      listeners.forEach(({ evt, fn }) => es.removeEventListener(evt, fn))
      es.close()
    }
  }, [])
}
