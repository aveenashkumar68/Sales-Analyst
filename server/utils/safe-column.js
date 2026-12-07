/**
 * Validates that an upload id is strictly numeric digits.
 * @param {string|number} id
 * @returns {string}
 */
export function validateId(id) {
  const str = String(id ?? '');
  if (!/^\d+$/.test(str)) {
    const err = new Error('Invalid upload ID');
    err.status = 400;
    err.code = 'INVALID_ID';
    throw err;
  }
  return str;
}

/**
 * Validates a column name against the profiled whitelist and returns it double-quoted.
 * @param {string} name
 * @param {string[]} allowedColumns
 * @returns {string}
 */
export function safeColumn(name, allowedColumns) {
  if (typeof name !== 'string' || !Array.isArray(allowedColumns) || !allowedColumns.includes(name)) {
    const err = new Error(`Invalid or disallowed column: ${String(name)}`);
    err.status = 400;
    err.code = 'INVALID_COLUMN';
    throw err;
  }
  return `"${name.replace(/"/g, '""')}"`;
}

/**
 * Formats a server-generated table name for a validated numeric upload ID.
 * @param {string|number} id
 * @returns {string}
 */
export function tableNameFor(id) {
  return `upload_${validateId(id)}`;
}
