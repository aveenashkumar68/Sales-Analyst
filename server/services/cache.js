import crypto from 'node:crypto';

const DEFAULT_TTL_MS = 5 * 60 * 1000;
const store = new Map();

/**
 * Builds a deterministic cache key for an upload, endpoint, and payload.
 * @param {string} uploadId
 * @param {string} endpoint
 * @param {unknown} payload
 * @returns {string}
 */
export function makeCacheKey(uploadId, endpoint, payload = {}) {
  const hash = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
  return `${uploadId}:${endpoint}:${hash}`;
}

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

export function setCached(key, value, ttlMs = DEFAULT_TTL_MS) {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function invalidateUploadCache(uploadId) {
  const prefix = `${uploadId}:`;
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}
