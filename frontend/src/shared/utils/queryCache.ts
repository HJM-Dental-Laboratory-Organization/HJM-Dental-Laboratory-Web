interface CacheEntry<T> {
  data: T
  expiresAt: number
}

const DEFAULT_TTL_MS = import.meta.env.MODE === 'test' ? 0 : 15_000
const STORAGE_PREFIX = 'hjm_qcache:'

const store = new Map<string, CacheEntry<unknown>>()
const inFlight = new Map<string, Promise<unknown>>()

const readPersisted = <T>(key: string): T | undefined => {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    return raw ? (JSON.parse(raw) as T) : undefined
  } catch {
    return undefined
  }
}

const writePersisted = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data))
  } catch {
    // Ignore storage quota / private mode errors
  }
}

const getFallback = <T>(key: string, hit?: CacheEntry<T>): T | undefined =>
  hit !== undefined ? hit.data : readPersisted<T>(key)

/**
 * Deduplicates concurrent requests, caches in memory for `ttlMs`,
 * and falls back to stale/persisted cache when offline.
 */
export async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number = DEFAULT_TTL_MS
): Promise<T> {
  const now = Date.now()
  const hit = store.get(key) as CacheEntry<T> | undefined
  if (hit && hit.expiresAt > now) {
    return hit.data
  }

  if (ttlMs > 0 && typeof navigator !== 'undefined' && !navigator.onLine) {
    const offlineData = getFallback(key, hit)
    if (offlineData !== undefined) return offlineData
  }

  const pending = inFlight.get(key) as Promise<T> | undefined
  if (pending) {
    return pending
  }

  const promise = fetcher()
    .then((data) => {
      if (ttlMs > 0) {
        store.set(key, { data, expiresAt: Date.now() + ttlMs })
        writePersisted(key, data)
      }
      return data
    })
    .catch((err) => {
      if (ttlMs > 0 && !err?.response) {
        const offlineData = getFallback(key, hit)
        if (offlineData !== undefined) return offlineData
      }
      throw err
    })
    .finally(() => {
      inFlight.delete(key)
    })

  inFlight.set(key, promise)
  return promise
}

/**
 * Invalidates cached entries matching `prefix`, or clears the entire cache.
 */
export function invalidateCache(prefix?: string): void {
  if (!prefix) {
    store.clear()
  } else {
    for (const key of store.keys()) {
      if (key.startsWith(prefix)) {
        store.delete(key)
      }
    }
  }

  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (!k || !k.startsWith(STORAGE_PREFIX)) continue
      const cacheKey = k.slice(STORAGE_PREFIX.length)
      if (!prefix || cacheKey.startsWith(prefix)) {
        localStorage.removeItem(k)
      }
    }
  } catch {
    // Ignore storage errors
  }
}
