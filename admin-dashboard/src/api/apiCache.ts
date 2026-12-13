export const DEFAULT_CACHE_TTL_MS = 25_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function hashToken(token: string): string {
  let hash = 2166136261;
  for (let i = 0; i < token.length; i += 1) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function stableSerializeParams(params: unknown): string {
  if (!params || typeof params !== 'object') return '';
  if (params instanceof URLSearchParams) {
    const entries = Array.from(params.entries()).sort(([a], [b]) => a.localeCompare(b));
    return JSON.stringify(entries);
  }
  const obj = params as Record<string, unknown>;
  const sortedKeys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return JSON.stringify(sortedKeys.map((k) => [k, obj[k]]));
}

export function buildCacheKey(
  url: string,
  params?: unknown,
  authToken?: string | null,
): string {
  const scope = authToken ? hashToken(authToken) : 'anon';
  const normalizedUrl = url.trim();
  const paramStr = stableSerializeParams(params);
  return `${scope}:${normalizedUrl}?${paramStr}`;
}

export function getCachedResponse<T>(key: string, now = Date.now()): T | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (now >= entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCachedResponse<T>(
  key: string,
  value: T,
  ttlMs = DEFAULT_CACHE_TTL_MS,
  now = Date.now(),
): void {
  if (ttlMs <= 0) return;
  responseCache.set(key, { value, expiresAt: now + ttlMs });
}

export function getInFlight<T>(key: string): Promise<T> | null {
  return (inFlightRequests.get(key) as Promise<T> | undefined) ?? null;
}

export function setInFlight<T>(key: string, promise: Promise<T>): void {
  inFlightRequests.set(key, promise);
}

export function deleteInFlight(key: string): void {
  inFlightRequests.delete(key);
}

export function clearApiCache(): void {
  responseCache.clear();
  inFlightRequests.clear();
}
