/**
 * Simple per-email rate limiter middleware.
 * Limits to `max` requests per sliding `windowMs` per email address.
 * NOTE: This uses in-memory storage (Map) and is suitable for single-instance deployments or development.
 * For production use a centralized store like Redis (e.g. with `ioredis` and a Lua script or use `rate-limiter-flexible`).
 */
const attempts = new Map(); // email -> array of timestamps (ms)

function rateLimiter(options = {}) {
  const windowMs = options.windowMs || 60 * 60 * 1000; // 1 hour
  const max = options.max || 3;

  return async (req, res, next) => {
    try {
      const email = (req.body && req.body.email || '').toLowerCase().trim();
      if (!email) return res.status(400).json({ error: 'email is required' });

      const now = Date.now();
      const windowStart = now - windowMs;

      const arr = attempts.get(email) || [];
      // remove expired timestamps
      const recent = arr.filter(ts => ts > windowStart);

      if (recent.length >= max) {
        // Too many requests in window
        return res.status(429).json({ error: 'Too many password reset requests. Try again later.' });
      }

      // record this attempt
      recent.push(now);
      attempts.set(email, recent);

      // proceed
      next();
    } catch (err) {
      console.error('rateLimiter error', err);
      // fail open (do not block users) but log
      next();
    }
  };
}

module.exports = rateLimiter;
