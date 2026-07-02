/**
 * Tiny in-memory fixed-window rate limiter — protects the public demo (and the
 * free Gemini quota) from abuse. Per-instance only, which is fine as a soft guard.
 */

type Entry = { count: number; resetAt: number };
const store = new Map<string, Entry>();

export type RateResult = { allowed: boolean; remaining: number; resetInMs: number };

export function rateLimit(key: string, limit: number, windowMs: number, now: number = Date.now()): RateResult {
  const existing = store.get(key);
  if (!existing || now >= existing.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetInMs: windowMs };
  }
  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetInMs: existing.resetAt - now };
  }
  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, resetInMs: existing.resetAt - now };
}

export function clientKey(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0]!.trim() : "") || "anonymous";
}
