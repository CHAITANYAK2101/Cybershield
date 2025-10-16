type Key = string;

const failedAttempts: Map<Key, { count: number; firstAt: number }> = new Map();

export function recordFailedAttempt(key: Key) {
  const now = Date.now();
  const rec = failedAttempts.get(key);
  if (!rec) {
    failedAttempts.set(key, { count: 1, firstAt: now });
    return;
  }
  // reset window after 15 minutes
  if (now - rec.firstAt > 15 * 60 * 1000) {
    failedAttempts.set(key, { count: 1, firstAt: now });
  } else {
    rec.count += 1;
  }
}

export function getFailedCount(key: Key): number {
  const rec = failedAttempts.get(key);
  if (!rec) return 0;
  // expire after 15 minutes
  if (Date.now() - rec.firstAt > 15 * 60 * 1000) {
    failedAttempts.delete(key);
    return 0;
  }
  return rec.count;
}

export function classifySession(opts: { key: Key; ip?: string | null }): "real_user" | "decoy_user" {
  const hour = new Date().getHours();
  const failed = getFailedCount(opts.key);
  const isOddHour = hour >= 0 && hour <= 4; // simple heuristic
  if (failed >= 3) return "decoy_user";
  if (isOddHour && failed >= 1) return "decoy_user";
  return "real_user";
}


