import { queryAll } from './db.js';
import { safeColumn } from '../utils/safe-column.js';

const GRANULARITY_MAP = {
  day: 'strftime(\'%Y-%m-%d\', %COL%)',
  month: 'strftime(\'%Y-%m\', %COL%)',
  year: 'strftime(\'%Y\', %COL%)',
};

/**
 * Returns the list of profiled column names for an upload.
 * @param {{ columns: Array<{ name: string }> }} meta
 * @returns {string[]}
 */
export function getAllowedColumns(meta) {
  return meta.columns.map((c) => c.name);
}

/**
 * Builds a parameterized WHERE clause from the shared filter object.
 */
export function buildWhereClause(filters = {}, allowedColumns, metricCol, dateCol) {
  const clauses = [];
  const params = [];

  if (Array.isArray(filters.dateRange) && filters.dateRange.length === 2 && dateCol) {
    const qDate = safeColumn(dateCol, allowedColumns);
    const [start, end] = filters.dateRange;
    if (start) {
      clauses.push(`date(${qDate}) >= date(?)`);
      params.push(String(start));
    }
    if (end) {
      clauses.push(`date(${qDate}) <= date(?)`);
      params.push(String(end));
    }
  }

  if (filters.dimensions && typeof filters.dimensions === 'object') {
    for (const [dimCol, values] of Object.entries(filters.dimensions)) {
      if (!Array.isArray(values) || values.length === 0) continue;
      const qDim = safeColumn(dimCol, allowedColumns);
      const placeholders = values.map(() => '?').join(', ');
      clauses.push(`CAST(${qDim} AS TEXT) IN (${placeholders})`);
      values.forEach((v) => params.push(String(v)));
    }
  }

  if (Array.isArray(filters.metricRange) && filters.metricRange.length === 2 && metricCol) {
    const qMetric = safeColumn(metricCol, allowedColumns);
    const [minVal, maxVal] = filters.metricRange;
    if (minVal !== null && minVal !== undefined && minVal !== '') {
      clauses.push(`CAST(${qMetric} AS REAL) >= ?`);
      params.push(Number(minVal));
    }
    if (maxVal !== null && maxVal !== undefined && maxVal !== '') {
      clauses.push(`CAST(${qMetric} AS REAL) <= ?`);
      params.push(Number(maxVal));
    }
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  return { whereSql, params };
}

/**
 * Fetches KPI summary metrics via SQL.
 */
export async function queryKpis(meta, body = {}) {
  const allowed = getAllowedColumns(meta);
  const metricCol = body.metric ? body.metric : findDefaultByRole(meta, 'metric');
  const secondMetricCol = body.secondMetric || findSecondMetric(meta, metricCol);
  const dateCol = body.dateColumn || findDefaultByRole(meta, 'date');
  const { whereSql, params } = buildWhereClause(body.filters, allowed, metricCol, dateCol);

  if (!metricCol) {
    const [cnt] = await queryAll(`SELECT COUNT(*) AS row_count FROM ${meta.tableName} ${whereSql}`, params);
    return {
      primaryMetric: null,
      secondaryMetric: null,
      totalPrimary: 0,
      totalSecondary: 0,
      averagePrimary: 0,
      rowCount: Number(cnt?.row_count ?? 0),
    };
  }

  const qPrimary = safeColumn(metricCol, allowed);
  const secSelect = secondMetricCol
    ? `COALESCE(SUM(CAST(${safeColumn(secondMetricCol, allowed)} AS REAL)), 0) AS total_secondary`
    : 'COUNT(*) AS total_secondary';

  const sql = `
    SELECT
      COALESCE(SUM(CAST(${qPrimary} AS REAL)), 0) AS total_primary,
      COALESCE(AVG(CAST(${qPrimary} AS REAL)), 0) AS avg_primary,
      ${secSelect},
      COUNT(*) AS row_count
    FROM ${meta.tableName}
    ${whereSql}
  `;
  const [row] = await queryAll(sql, params);

  return {
    primaryMetric: metricCol,
    secondaryMetric: secondMetricCol || 'Transactions',
    totalPrimary: Number(row?.total_primary ?? 0),
    totalSecondary: Number(row?.total_secondary ?? 0),
    averagePrimary: Number(row?.avg_primary ?? 0),
    rowCount: Number(row?.row_count ?? 0),
  };
}

/**
 * Fetches trend data grouped by day, month, or year via SQL.
 */
export async function queryTrend(meta, body = {}) {
  const allowed = getAllowedColumns(meta);
  const metricCol = body.metric || findDefaultByRole(meta, 'metric');
  const dateCol = body.dateColumn || findDefaultByRole(meta, 'date');
  const dimCol = body.dimension || findDefaultByRole(meta, 'dimension');
  const granularity = GRANULARITY_MAP[body.granularity] ? body.granularity : 'month';

  if (!metricCol || !dateCol) {
    return { periods: [], average: 0, segments: [] };
  }

  const qMetric = safeColumn(metricCol, allowed);
  const qDate = safeColumn(dateCol, allowed);
  const periodExpr = GRANULARITY_MAP[granularity].replace('%COL%', qDate);
  const { whereSql, params } = buildWhereClause(body.filters, allowed, metricCol, dateCol);

  const nonNullDateWhere = whereSql ? `${whereSql} AND ${qDate} IS NOT NULL` : `WHERE ${qDate} IS NOT NULL`;
  const sql = `
    SELECT ${periodExpr} AS period, COALESCE(SUM(CAST(${qMetric} AS REAL)), 0) AS total
    FROM ${meta.tableName}
    ${nonNullDateWhere}
    GROUP BY period
    ORDER BY period ASC
    LIMIT 1000
  `;
  const rows = await queryAll(sql, params);
  const segments = dimCol ? await queryTopSegmentsForTrend(meta, allowed, qMetric, periodExpr, nonNullDateWhere, params, dimCol) : {};

  const periods = rows
    .filter((r) => r.period !== null)
    .map((r) => {
      const seg = segments[r.period] || { a: Number(r.total) * 0.58, b: Number(r.total) * 0.42 };
      return {
        period: r.period,
        total: Number(r.total),
        segmentA: Number(seg.a.toFixed(2)),
        segmentB: Number(seg.b.toFixed(2)),
      };
    });

  const avg = periods.length > 0
    ? periods.reduce((sum, p) => sum + p.total, 0) / periods.length
    : 0;

  return { periods, average: Number(avg.toFixed(2)), segments: Object.keys(segments).length > 0 ? ['Primary', 'Secondary'] : [] };
}

async function queryTopSegmentsForTrend(meta, allowed, qMetric, periodExpr, whereSql, params, dimCol) {
  const qDim = safeColumn(dimCol, allowed);
  const topTwo = await queryAll(
    `SELECT CAST(${qDim} AS TEXT) AS val, SUM(CAST(${qMetric} AS REAL)) AS s FROM ${meta.tableName} ${whereSql} GROUP BY val ORDER BY s DESC LIMIT 2`,
    params
  );
  if (topTwo.length < 2) return {};

  const [v1, v2] = [topTwo[0].val, topTwo[1].val];
  const rows = await queryAll(
    `SELECT ${periodExpr} AS period,
       COALESCE(SUM(CASE WHEN CAST(${qDim} AS TEXT) = ? THEN CAST(${qMetric} AS REAL) ELSE 0 END), 0) AS seg_a,
       COALESCE(SUM(CASE WHEN CAST(${qDim} AS TEXT) = ? THEN CAST(${qMetric} AS REAL) ELSE 0 END), 0) AS seg_b
     FROM ${meta.tableName} ${whereSql}
     GROUP BY period ORDER BY period ASC LIMIT 1000`,
    [...params, v1, v2]
  );

  const map = {};
  for (const r of rows) {
    if (r.period !== null) {
      map[r.period] = { a: Number(r.seg_a), b: Number(r.seg_b) };
    }
  }
  return map;
}

/**
 * Fetches Top-N breakdown by a dimension via SQL.
 */
export async function queryTop(meta, body = {}) {
  const allowed = getAllowedColumns(meta);
  const metricCol = body.metric || findDefaultByRole(meta, 'metric');
  const dimCol = body.dimension || findDefaultByRole(meta, 'dimension');
  const dateCol = body.dateColumn || findDefaultByRole(meta, 'date');
  const limit = Math.min(Math.max(Number(body.limit) || 10, 1), 100);

  if (!metricCol || !dimCol) return { items: [], grandTotal: 0 };

  const qMetric = safeColumn(metricCol, allowed);
  const qDim = safeColumn(dimCol, allowed);
  const { whereSql, params } = buildWhereClause(body.filters, allowed, metricCol, dateCol);

  const items = await queryAll(
    `SELECT COALESCE(CAST(${qDim} AS TEXT), 'Unknown') AS name,
            COALESCE(SUM(CAST(${qMetric} AS REAL)), 0) AS value,
            COUNT(*) AS count
     FROM ${meta.tableName}
     ${whereSql}
     GROUP BY name
     ORDER BY value DESC
     LIMIT ?`,
    [...params, limit]
  );

  const [totalRow] = await queryAll(
    `SELECT COALESCE(SUM(CAST(${qMetric} AS REAL)), 0) AS grand_total FROM ${meta.tableName} ${whereSql}`,
    params
  );
  const grandTotal = Number(totalRow?.grand_total ?? 0);

  return {
    grandTotal,
    items: items.map((r) => ({
      name: String(r.name),
      value: Number(r.value),
      count: Number(r.count),
      sharePct: grandTotal > 0 ? Number(((Number(r.value) / grandTotal) * 100).toFixed(1)) : 0,
    })),
  };
}

/**
 * Fetches Top 3 share breakdown.
 */
export async function queryShare(meta, body = {}) {
  return queryTop(meta, { ...body, limit: 3 });
}

/**
 * Fetches available filter options via SQL.
 */
export async function queryFilterOptions(meta, body = {}) {
  const allowed = getAllowedColumns(meta);
  const metricCol = body.metric || findDefaultByRole(meta, 'metric');
  const dateCol = body.dateColumn || findDefaultByRole(meta, 'date');
  const dimCols = meta.columns.filter((c) => meta.roles[c.name] === 'dimension').map((c) => c.name);

  let dateBounds = null;
  if (dateCol) {
    const qDate = safeColumn(dateCol, allowed);
    const [d] = await queryAll(
      `SELECT MIN(date(${qDate})) AS min_d, MAX(date(${qDate})) AS max_d
       FROM ${meta.tableName} WHERE ${qDate} IS NOT NULL`
    );
    if (d?.min_d && d?.max_d) dateBounds = [d.min_d, d.max_d];
  }

  let metricBounds = [0, 100];
  if (metricCol) {
    const qMetric = safeColumn(metricCol, allowed);
    const [m] = await queryAll(
      `SELECT COALESCE(MIN(CAST(${qMetric} AS REAL)), 0) AS min_v,
              COALESCE(MAX(CAST(${qMetric} AS REAL)), 0) AS max_v
       FROM ${meta.tableName}`
    );
    metricBounds = [Math.floor(Number(m?.min_v ?? 0)), Math.ceil(Number(m?.max_v ?? 0))];
  }

  const dimensions = {};
  for (const col of dimCols.slice(0, 4)) {
    const qDim = safeColumn(col, allowed);
    const vals = await queryAll(
      `SELECT DISTINCT CAST(${qDim} AS TEXT) AS v FROM ${meta.tableName} WHERE ${qDim} IS NOT NULL ORDER BY v ASC LIMIT 50`
    );
    dimensions[col] = vals.map((r) => String(r.v));
  }

  return { dateBounds, metricBounds, dimensions };
}

/**
 * Exports filtered rows as CSV text.
 */
export async function exportFilteredCsv(meta, body = {}) {
  const allowed = getAllowedColumns(meta);
  const metricCol = body.metric || findDefaultByRole(meta, 'metric');
  const dateCol = body.dateColumn || findDefaultByRole(meta, 'date');
  const { whereSql, params } = buildWhereClause(body.filters, allowed, metricCol, dateCol);

  const rows = await queryAll(`SELECT * FROM ${meta.tableName} ${whereSql} LIMIT 100000`, params);
  const headers = allowed;
  const escapeCsv = (val) => {
    if (val === null || val === undefined) return '';
    const s = String(val);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lines = [headers.map(escapeCsv).join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => escapeCsv(row[h])).join(','));
  }
  return lines.join('\n');
}

function findDefaultByRole(meta, role) {
  const found = meta.columns.find((c) => meta.roles[c.name] === role);
  return found ? found.name : null;
}

function findSecondMetric(meta, primaryMetric) {
  const found = meta.columns.find((c) => meta.roles[c.name] === 'metric' && c.name !== primaryMetric);
  return found ? found.name : null;
}
