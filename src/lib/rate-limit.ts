/** Counts of recent requests, kept in this one server process. */
const hits = new Map<string, number[]>();
const MAX_KEYS = 10_000;

/** The caller's address as the proxy in front of the app reports it. */
export const clientIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";

/** True while `key` has made fewer than `limit` requests in the last `windowMs`. */
export function allow(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  if (hits.size >= MAX_KEYS) hits.clear();
  const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
  const ok = recent.length < limit;
  if (ok) recent.push(now);
  hits.set(key, recent);
  return ok;
}

export const tooMany = () => Response.json({ error: "Too many requests. Please wait a few minutes." }, { status: 429 });
