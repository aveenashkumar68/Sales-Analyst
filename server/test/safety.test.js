import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';

import { safeColumn, validateId, tableNameFor } from '../utils/safe-column.js';
import { guessRole } from '../services/roles.js';
import { buildWhereClause, queryKpis, queryShare, queryTrend } from '../services/query-builder.js';
import { profileUploadedCsv } from '../services/profiler.js';
import { computeQualityReport } from '../services/quality.js';
import { generateInsights } from '../services/insights.js';
import { getUpload } from '../services/db.js';

test('validateId accepts digits and rejects injection payloads', () => {
  assert.equal(validateId('42'), '42');
  assert.equal(tableNameFor('7'), 'upload_7');
  assert.throws(() => validateId('1; DROP TABLE x'), { code: 'INVALID_ID', status: 400 });
  assert.throws(() => validateId('abc'), { code: 'INVALID_ID', status: 400 });
  assert.throws(() => validateId(''), { code: 'INVALID_ID', status: 400 });
});

test('safeColumn whitelists columns and rejects SQL injection attempts', () => {
  const allowed = ['Order Date', 'Sales', 'Category'];
  assert.equal(safeColumn('Sales', allowed), '"Sales"');
  assert.equal(safeColumn('Order Date', allowed), '"Order Date"');
  assert.throws(() => safeColumn('Sales"; DROP TABLE x; --', allowed), { code: 'INVALID_COLUMN', status: 400 });
  assert.throws(() => safeColumn('UnknownCol', allowed), { code: 'INVALID_COLUMN', status: 400 });
});

test('buildWhereClause parameterizes filter values safely', () => {
  const allowed = ['Region', 'Sales', 'Order Date'];
  const { whereSql, params } = buildWhereClause(
    {
      dimensions: { Region: ["South'; DROP TABLE x; --"] },
      metricRange: [10, 500],
      dateRange: ['2024-01-01', '2024-06-30'],
    },
    allowed,
    'Sales',
    'Order Date'
  );
  assert.ok(!whereSql.includes("DROP TABLE"));
  assert.equal(params[2], "South'; DROP TABLE x; --");
  assert.equal(params[3], 10);
  assert.equal(params[4], 500);
});

test('guessRole assigns expected roles for date, id, metric, dimension, text', () => {
  assert.equal(guessRole({ name: 'Order Date', type: 'DATE', uniqueCount: 20 }, 100), 'date');
  assert.equal(guessRole({ name: 'Order ID', type: 'VARCHAR', uniqueCount: 99 }, 100), 'id');
  assert.equal(guessRole({ name: 'Sales', type: 'DOUBLE', uniqueCount: 45 }, 100), 'metric');
  assert.equal(guessRole({ name: 'Category', type: 'VARCHAR', uniqueCount: 3 }, 100), 'dimension');
  assert.equal(guessRole({ name: 'Notes', type: 'VARCHAR', uniqueCount: 80 }, 100), 'text');
});

test('end-to-end Pandas cleaning, profiling, and SQLite SQL querying', async () => {
  const csvContent = [
    'Order ID, Order Date , Category , Region , Sales , Profit',
    'CA-1,2024-01-05, Technology , West , "$1,200.50" , 240.10',
    'CA-1,2024-01-05, Technology , West , "$1,200.50" , 240.10',
    'CA-2,2024-01-12, Furniture , East , 850.00 , 170.00',
    'CA-3,2024-02-02, Office Supplies , South , 340.00 , 68.00',
    'CA-4,2024-02-14, Technology , West , 2400.00 , 600.00',
    'CA-5,2024-03-04, Furniture , Central , 620.00 , 90.00',
    'CA-6,2024-03-19, Technology , South , 1500.00 , 375.00',
    ',,,,,',
  ].join('\n');

  const tmp = path.join(os.tmpdir(), `salesanalyst-test-${Date.now()}.csv`);
  await fs.writeFile(tmp, csvContent, 'utf8');

  try {
    const profile = await profileUploadedCsv(tmp, 'ephemeral.csv');
    assert.ok(profile.id);
    assert.equal(profile.rowCount, 6);
    assert.equal(profile.duplicateRows, 1);
    assert.equal(profile.droppedRows, 1);
    assert.equal(profile.sampleRows.length, 5);

    const meta = getUpload(profile.id);
    const kpis = await queryKpis(meta, {});
    assert.ok(kpis.totalPrimary > 0);
    assert.equal(kpis.rowCount, 6);

    const share = await queryShare(meta, {});
    assert.ok(share.items.length > 0 && share.items.length <= 3);

    const trend = await queryTrend(meta, { granularity: 'month' });
    assert.equal(trend.periods.length, 3);

    const quality = await computeQualityReport(meta);
    assert.equal(quality.totalRows, 6);

    const ins = await generateInsights(meta, {});
    assert.ok(ins.insights.length > 0);

    const injKpis = await queryKpis(meta, {
      filters: { dimensions: { Region: ["South'; DROP TABLE x; --"] } },
    });
    assert.equal(injKpis.rowCount, 0);
  } finally {
    await fs.unlink(tmp).catch(() => {});
  }
});
