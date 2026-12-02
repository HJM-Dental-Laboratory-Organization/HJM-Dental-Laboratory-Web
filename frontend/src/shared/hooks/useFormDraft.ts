import { useState, useEffect, useCallback, useRef } from 'react'

export interface UseFormDraftOptions {
  userId?: string | number | null
  debounceMs?: number
}

interface StoredDraft<T> {
  data: T
  savedAt: string
}

const buildKey = (key: string, userId?: string | number | null) =>
  `hjm_draft:${userId ?? 'anon'}:${key}`

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return isOnline
}

export function useFormDraft<T>(
  storageKey: string,
  initialValue: T | (() => T),
  options?: UseFormDraftOptions
) {
  const fullKey = buildKey(storageKey, options?.userId)
  const debounceMs = options?.debounceMs ?? 250

  const resolveInitial = useCallback(
    (): T =>
      typeof initialValue === 'function'
        ? (initialValue as () => T)()
        : initialValue,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const readStored = useCallback((): StoredDraft<T> | null => {
    try {
      const raw = localStorage.getItem(fullKey)
      if (!raw) return null
      const parsed = JSON.parse(raw) as StoredDraft<T>
      if (parsed && 'data' in parsed) return parsed
      return null
    } catch {
      return null
    }
  }, [fullKey])

  const initialStored = readStored()
  const [value, setValue] = useState<T>(() =>
    initialStored ? initialStored.data : resolveInitial()
  )
  const [restoredFromDraft, setRestoredFromDraft] = useState<boolean>(() =>
    Boolean(initialStored)
  )
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() =>
    initialStored ? initialStored.savedAt : null
  )

  const latestRef = useRef(value)
  latestRef.current = value
  const dirtyRef = useRef(false)

  const persistNow = useCallback(
    (nextVal: T) => {
      try {
        const savedAt = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
        const payload: StoredDraft<T> = { data: nextVal, savedAt }
        localStorage.setItem(fullKey, JSON.stringify(payload))
        setLastSavedAt(savedAt)
      } catch {
        // Ignore storage quota errors
      }
    },
    [fullKey]
  )

  // Re-load if userId changes after mount
  useEffect(() => {
    const stored = readStored()
    if (stored) {
      setValue(stored.data)
      setRestoredFromDraft(true)
      setLastSavedAt(stored.savedAt)
      dirtyRef.current = false
    }
  }, [fullKey, readStored])

  // Debounced auto-save when dirty
  useEffect(() => {
    if (!dirtyRef.current) return
    const timer = window.setTimeout(() => {
      persistNow(value)
    }, debounceMs)
    return () => window.clearTimeout(timer)
  }, [value, debounceMs, persistNow])

  // Flush immediately on tab close / reload
  useEffect(() => {
    const flush = () => {
      if (dirtyRef.current) persistNow(latestRef.current)
    }
    window.addEventListener('beforeunload', flush)
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('beforeunload', flush)
      window.removeEventListener('pagehide', flush)
    }
  }, [persistNow])

  const updateValue = useCallback((updater: T | ((prev: T) => T)) => {
    dirtyRef.current = true
    setValue(updater)
  }, [])

  const clearDraft = useCallback(
    (resetTo?: T) => {
      dirtyRef.current = false
      try {
        localStorage.removeItem(fullKey)
      } catch {
        // Ignore storage errors
      }
      setRestoredFromDraft(false)
      setLastSavedAt(null)
      if (resetTo !== undefined) setValue(resetTo)
    },
    [fullKey]
  )

  return {
    value,
    setValue: updateValue,
    restoredFromDraft,
    lastSavedAt,
    clearDraft,
  }
}
