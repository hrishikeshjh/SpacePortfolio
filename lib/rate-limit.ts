export interface RateLimitResult {
  allowed: boolean
  retryAfterSeconds: number
}

interface RateLimitEntry {
  count: number
  resetAt: number
}

interface RateLimiterOptions {
  maxRequests: number
  windowMs: number
  maxEntries?: number
}

/**
 * Creates an in-memory LRU-bounded fixed-window rate limiter.
 */
export function createRateLimiter({
  maxRequests,
  windowMs,
  maxEntries = 5000,
}: RateLimiterOptions) {
  const store = new Map<string, RateLimitEntry>()

  function check(key: string, now = Date.now()): RateLimitResult {
    const existing = store.get(key)

    if (!existing || now >= existing.resetAt) {
      if (store.has(key)) {
        store.delete(key)
      } else if (store.size >= maxEntries) {
        const oldestKey = store.keys().next().value
        if (oldestKey !== undefined) {
          store.delete(oldestKey)
        }
      }

      store.set(key, { count: 1, resetAt: now + windowMs })
      return { allowed: true, retryAfterSeconds: 0 }
    }

    // Refresh LRU position
    store.delete(key)
    store.set(key, existing)

    if (existing.count >= maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
      return { allowed: false, retryAfterSeconds }
    }

    existing.count += 1
    return { allowed: true, retryAfterSeconds: 0 }
  }

  function reset() {
    store.clear()
  }

  return { check, reset }
}

/**
 * Extracts the client IP address from standard proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim()
    if (firstIp) return firstIp
  }

  const realIp = request.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp

  return 'unknown'
}
