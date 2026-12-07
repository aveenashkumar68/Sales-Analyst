import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../uploads');
const dbPath = path.join(uploadsDir, 'salesanalyst.sqlite');

let dbInstance = null;
const uploads = new Map();

export function getDbPath() {
  fs.mkdirSync(uploadsDir, { recursive: true });
  return dbPath;
}

/**
 * Returns the singleton SQLite DatabaseSync instance.
 * @returns {DatabaseSync}
 */
export function getDb() {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(getDbPath());
  }
  return dbInstance;
}

/**
 * Executes a parameterized SQL SELECT query and returns row objects.
 * @param {string} sql
 * @param {unknown[]} params
 * @returns {Promise<Record<string, unknown>[]>}
 */
export async function queryAll(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  return stmt.all(...params);
}

/**
 * Executes a parameterized SQL statement without returning rows.
 * @param {string} sql
 * @param {unknown[]} params
 */
export async function execSql(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.run(...params);
}

export function saveUpload(id, meta) {
  uploads.set(String(id), meta);
}

export function getUpload(id) {
  return uploads.get(String(id)) || null;
}

export function deleteUploadMeta(id) {
  uploads.delete(String(id));
}

export function listUploads() {
  return Array.from(uploads.entries());
}
