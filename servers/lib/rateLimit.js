/**
 * Shared in-memory per-IP rate limiter middleware (no external dependencies).
 * Used by Experiments 10 and 11.
 */
function createRateLimiter({
  windowMs = 60 * 1000,
  maxRequests = 20,
  message = "Rate limit exceeded. Please wait a minute and try again.",
} = {}) {
  const hits = new Map();

  return function rateLimitMiddleware(req, _res, next) {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const entry = hits.get(ip);

    if (!entry || now >= entry.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= maxRequests) {
      const err = new Error(message);
      err.status = 429;
      return next(err);
    }

    entry.count += 1;
    return next();
  };
}

module.exports = { createRateLimiter };
