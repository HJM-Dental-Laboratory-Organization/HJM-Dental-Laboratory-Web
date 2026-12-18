/**
 * Extract an array payload uniformly from heterogeneous API responses
 * (`res.data.data`, `res.data.value`, `res.data`, `res.value`, or raw arrays).
 */
export function extractList<T = any>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[]
  const obj = res as {
    data?: unknown
    value?: unknown
    items?: unknown
  } | null
  if (!obj || typeof obj !== 'object') return []
  if (Array.isArray(obj.data)) return obj.data as T[]
  if (Array.isArray(obj.value)) return obj.value as T[]
  if (Array.isArray(obj.items)) return obj.items as T[]
  return []
}

export function makeIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}
