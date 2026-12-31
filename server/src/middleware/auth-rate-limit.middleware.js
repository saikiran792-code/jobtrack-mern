const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 10;
const MAX_TRACKED_IPS = 5000;
const attempts = new Map();

const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [ip, bucket] of attempts) {
    if (bucket.resetAt <= now) attempts.delete(ip);
  }
}, WINDOW_MS);
cleanup.unref();

const limitAuthAttempts = (req, res, next) => {
  const now = Date.now();
  const key = req.ip;
  let bucket = attempts.get(key);

  if (!bucket || bucket.resetAt <= now) {
    if (!bucket && attempts.size >= MAX_TRACKED_IPS) {
      return res.status(429).json({ success: false, message: "Too many requests; try again later" });
    }
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(key, bucket);
  }

  bucket.count += 1;
  res.set("RateLimit-Limit", String(MAX_REQUESTS));
  res.set("RateLimit-Remaining", String(Math.max(0, MAX_REQUESTS - bucket.count)));
  res.set("RateLimit-Reset", String(Math.ceil(bucket.resetAt / 1000)));
  if (bucket.count > MAX_REQUESTS) {
    res.set("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
    return res.status(429).json({ success: false, message: "Too many authentication attempts; try again later" });
  }

  next();
};

module.exports = limitAuthAttempts;
