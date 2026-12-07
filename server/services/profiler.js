import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDbPath, saveUpload } from './db.js';
import { guessRole } from './roles.js';
import { tableNameFor } from '../utils/safe-column.js';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pythonScript = path.resolve(__dirname, '../python/clean_and_load.py');
const PYTHON_BIN = process.env.PYTHON_BIN || 'python';

let nextUploadId = 1;

function createHttpError(message, status, code) {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  return err;
}

async function runPandasCleaner(filePath, dbPath, tableName) {
  try {
    const { stdout } = await execFileAsync(PYTHON_BIN, [pythonScript, filePath, dbPath, tableName], {
      maxBuffer: 5 * 1024 * 1024,
    });
    return JSON.parse(stdout);
  } catch (err) {
    if (err.stdout) {
      try {
        const parsed = JSON.parse(err.stdout);
        const status = parsed.code === 'TOO_MANY_ROWS' ? 413 : 400;
        throw createHttpError(parsed.error || 'CSV cleaning failed.', status, parsed.code || 'INVALID_CSV');
      } catch (parseErr) {
        if (parseErr.status) throw parseErr;
      }
    }
    throw createHttpError('Failed to process CSV with Python/Pandas.', 500, 'PYTHON_ERROR');
  }
}

/**
 * Cleans and loads an uploaded CSV using Python/Pandas into SQLite, then profiles roles.
 * @param {string} filePath
 * @param {string} originalName
 */
export async function profileUploadedCsv(filePath, originalName) {
  const stat = await fs.stat(filePath).catch(() => null);
  if (!stat || stat.size === 0) {
    await fs.unlink(filePath).catch(() => {});
    throw createHttpError('The uploaded CSV file is empty.', 400, 'EMPTY_CSV');
  }

  const id = String(nextUploadId++);
  const tableName = tableNameFor(id);
  const dbPath = getDbPath();

  const cleaned = await runPandasCleaner(filePath, dbPath, tableName);

  const columns = cleaned.columns.map((col) => ({
    ...col,
    role: guessRole(col, cleaned.rowCount),
  }));
  const roles = Object.fromEntries(columns.map((c) => [c.name, c.role]));

  const meta = {
    id,
    tableName,
    fileName: originalName,
    filePath,
    rowCount: cleaned.rowCount,
    rawRowCount: cleaned.rawRowCount,
    droppedRows: cleaned.droppedRows,
    duplicateRows: cleaned.duplicateRows,
    columns,
    roles,
    createdAt: Date.now(),
  };
  saveUpload(id, meta);

  return {
    id,
    fileName: originalName,
    rowCount: cleaned.rowCount,
    droppedRows: cleaned.droppedRows,
    duplicateRows: cleaned.duplicateRows,
    columns,
    sampleRows: cleaned.sampleRows,
  };
}
