/**
 * Lightweight Idempotency-Key middleware for mutating POST endpoints.
 * Prevents duplicate case or payment creation on client retries/double-clicks.
 */
const store = new Map();
const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 500;

function idempotency(req, res, next) {
  const key = req.headers['idempotency-key'];
  if (!key || typeof key !== 'string' || !key.trim()) {
    return next();
  }

  const now = Date.now();
  for (const [k, v] of store.entries()) {
    if (v.expiresAt <= now) store.delete(k);
  }

  const cacheKey = `${req.user?.userID || 'anon'}:${req.method}:${req.baseUrl}${req.path}:${key.trim()}`;
  const cached = store.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return res.status(cached.statusCode).json(cached.body);
  }

  const origJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      if (store.size >= MAX_ENTRIES) {
        const oldestKey = store.keys().next().value;
        if (oldestKey) store.delete(oldestKey);
      }
      store.set(cacheKey, {
        statusCode: res.statusCode,
        body,
        expiresAt: Date.now() + TTL_MS,
      });
    }
    return origJson(body);
  };

  return next();
}

module.exports = { idempotency };
