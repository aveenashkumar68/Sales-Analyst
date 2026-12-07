import fs from 'node:fs/promises';
import { execSql, listUploads, deleteUploadMeta } from '../services/db.js';
import { invalidateUploadCache } from '../services/cache.js';

const EXPIRY_MS = Number(process.env.UPLOAD_EXPIRY_MS) || 60 * 60 * 1000;
const CHECK_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Deletes expired uploads (table, temp file, metadata, cache).
 */
export async function cleanupExpiredUploads() {
  const now = Date.now();
  for (const [id, meta] of listUploads()) {
    if (now - meta.createdAt >= EXPIRY_MS) {
      await execSql(`DROP TABLE IF EXISTS ${meta.tableName}`).catch(() => {});
      if (meta.filePath) {
        await fs.unlink(meta.filePath).catch(() => {});
      }
      invalidateUploadCache(id);
      deleteUploadMeta(id);
    }
  }
}

/**
 * Starts the periodic upload cleanup timer.
 * @returns {NodeJS.Timeout}
 */
export function startCleanupJob() {
  const timer = setInterval(() => {
    cleanupExpiredUploads().catch((err) => console.error('[Cleanup] error:', err.message));
  }, CHECK_INTERVAL_MS);
  timer.unref();
  return timer;
}
