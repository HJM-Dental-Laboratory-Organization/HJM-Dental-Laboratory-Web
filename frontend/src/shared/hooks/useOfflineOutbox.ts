import { useState, useEffect, useCallback, useRef } from 'react'
import { jobOrderService } from '../../services'

export interface OutboxItem {
  id: string
  payload: any
  label: string
  createdAt: string
}

const OUTBOX_EVENT = 'hjm:outbox-updated'
const buildOutboxKey = (userId?: string | number | null) =>
  `hjm_outbox:${userId ?? 'anon'}`

export const isNetworkError = (err: any): boolean => {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true
  return !err?.response
}

const readQueue = (key: string): OutboxItem[] => {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const writeQueue = (key: string, items: OutboxItem[]) => {
  try {
    if (items.length === 0) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(items))
    window.dispatchEvent(new CustomEvent(OUTBOX_EVENT, { detail: { key } }))
  } catch {
    // Ignore storage quota errors
  }
}

export function useOfflineOutbox(
  userId?: string | number | null,
  onSynced?: (count: number) => void
) {
  const key = buildOutboxKey(userId)
  const [pendingItems, setPendingItems] = useState<OutboxItem[]>(() => readQueue(key))
  const [syncing, setSyncing] = useState(false)
  const syncingRef = useRef(false)
  const onSyncedRef = useRef(onSynced)
  onSyncedRef.current = onSynced

  const refreshQueue = useCallback(() => {
    setPendingItems(readQueue(key))
  }, [key])

  useEffect(() => {
    refreshQueue()
  }, [refreshQueue])

  const syncNow = useCallback(async () => {
    if (syncingRef.current) return
    if (typeof navigator !== 'undefined' && !navigator.onLine) return

    const queue = readQueue(key)
    if (queue.length === 0) return

    syncingRef.current = true
    setSyncing(true)

    let syncedCount = 0
    const remaining = [...queue]

    try {
      while (remaining.length > 0) {
        const item = remaining[0]
        try {
          await jobOrderService.create(item.payload)
          remaining.shift()
          syncedCount += 1
          writeQueue(key, remaining)
        } catch (err: any) {
          if (isNetworkError(err)) {
            break
          }
          // Drop permanently invalid 4xx payload so queue doesn't block forever
          remaining.shift()
          writeQueue(key, remaining)
        }
      }
      if (syncedCount > 0 && onSyncedRef.current) {
        onSyncedRef.current(syncedCount)
      }
    } finally {
      syncingRef.current = false
      setSyncing(false)
      setPendingItems(readQueue(key))
    }
  }, [key])

  const enqueue = useCallback(
    (payload: any, label: string) => {
      const next: OutboxItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        payload,
        label,
        createdAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }
      const updated = [...readQueue(key), next]
      writeQueue(key, updated)
      setPendingItems(updated)
      return next
    },
    [key]
  )

  useEffect(() => {
    const onOnline = () => {
      syncNow()
    }
    const onOutboxEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (!detail || detail.key === key) refreshQueue()
    }
    window.addEventListener('online', onOnline)
    window.addEventListener(OUTBOX_EVENT, onOutboxEvent)

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      syncNow()
    }

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener(OUTBOX_EVENT, onOutboxEvent)
    }
  }, [key, refreshQueue, syncNow])

  return {
    pendingItems,
    pendingCount: pendingItems.length,
    syncing,
    enqueue,
    syncNow,
  }
}
