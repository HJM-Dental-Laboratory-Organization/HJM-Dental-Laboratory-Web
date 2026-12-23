interface CacheEntry<T> {
  data: T
  expiresAt: number
}

const DEFAULT_TTL_MS = import.meta.env.MODE === 'test' ? 0 : 15_000

const store = new Map<string, CacheEntry<unknown>>()
const inFlight = new Map<string, Promise<unknown>>()

/**
 * Deduplicates concurrent requests and caches results in memory for `ttlMs`.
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

  const pending = inFlight.get(key) as Promise<T> | undefined
  if (pending) {
    return pending
  }

  const promise = fetcher()
    .then((data) => {
      if (ttlMs > 0) {
        store.set(key, { data, expiresAt: Date.now() + ttlMs })
      }
      return data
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
    return
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key)
    }
  }
}
