const VALID_ROLES = new Set(['date', 'metric', 'dimension', 'id', 'text']);

const NUMERIC_TYPES = new Set([
  'TINYINT', 'SMALLINT', 'INTEGER', 'INT', 'BIGINT', 'HUGEINT',
  'UTINYINT', 'USMALLINT', 'UINTEGER', 'UBIGINT',
  'FLOAT', 'DOUBLE', 'DECIMAL', 'REAL', 'NUMERIC',
]);

const DATE_TYPES = new Set(['DATE', 'TIMESTAMP', 'TIMESTAMP_NS', 'TIMESTAMP_MS', 'TIMESTAMP_S', 'TIMESTAMPTZ']);

/**
 * Checks whether a DuckDB type string is numeric.
 * @param {string} type
 * @returns {boolean}
 */
export function isNumericType(type) {
  const base = String(type || '').toUpperCase().split('(')[0].trim();
  return NUMERIC_TYPES.has(base);
}

/**
 * Checks whether a DuckDB type string is a date or timestamp.
 * @param {string} type
 * @returns {boolean}
 */
export function isDateType(type) {
  const base = String(type || '').toUpperCase().split('(')[0].trim();
  return DATE_TYPES.has(base);
}

/**
 * Heuristically assigns a semantic role to a profiled column.
 * Rules from ARCHITECTURE.md:
 * - date: DATE or TIMESTAMP
 * - id: numeric or text where unique / rows > 0.9 (for datasets with > 5 rows)
 * - metric: numeric where unique / rows <= 0.9
 * - dimension: text with <= 50 unique values
 * - text: everything else
 * @param {{ name: string, type: string, uniqueCount: number }} col
 * @param {number} totalRows
 * @returns {'date'|'metric'|'dimension'|'id'|'text'}
 */
const FLOAT_TYPES = new Set(['FLOAT', 'DOUBLE', 'DECIMAL', 'REAL', 'NUMERIC']);

export function guessRole(col, totalRows) {
  if (isDateType(col.type)) return 'date';
  const ratio = totalRows > 0 ? col.uniqueCount / totalRows : 0;
  const nameLower = String(col.name || '').toLowerCase();
  const baseType = String(col.type || '').toUpperCase().split('(')[0].trim();

  if (isNumericType(col.type)) {
    if (/(^id$|_id$|\bid\b|code|zip)/.test(nameLower)) return 'id';
    if (FLOAT_TYPES.has(baseType)) return 'metric';
    if (totalRows > 5 && ratio > 0.9) return 'id';
    return 'metric';
  }

  if (totalRows > 5 && ratio > 0.9) return 'id';
  if (col.uniqueCount <= 50) return 'dimension';
  return 'text';
}

/**
 * Validates and normalizes user-submitted role overrides.
 * @param {Record<string, string>} roleMap
 * @param {string[]} allowedColumns
 * @returns {Record<string, string>}
 */
export function validateRoles(roleMap, allowedColumns) {
  if (!roleMap || typeof roleMap !== 'object' || Array.isArray(roleMap)) {
    const err = new Error('Roles payload must be an object mapping column names to roles.');
    err.status = 400;
    err.code = 'INVALID_ROLES';
    throw err;
  }
  const normalized = {};
  for (const [col, role] of Object.entries(roleMap)) {
    if (!allowedColumns.includes(col)) {
      const err = new Error(`Unknown column in roles: ${col}`);
      err.status = 400;
      err.code = 'INVALID_COLUMN';
      throw err;
    }
    if (!VALID_ROLES.has(role)) {
      const err = new Error(`Invalid role "${role}" for column "${col}"`);
      err.status = 400;
      err.code = 'INVALID_ROLE';
      throw err;
    }
    normalized[col] = role;
  }
  return normalized;
}
