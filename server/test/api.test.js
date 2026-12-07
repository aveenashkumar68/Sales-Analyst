import test from 'node:test';
import assert from 'node:assert/strict';
import 'dotenv/config';
import { createApp } from '../app.js';

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns Server is ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.message, 'Server is ok');
});

test('POST /api/upload rejects non-CSV (.exe) and empty CSV files', async () => {
  const exeForm = new FormData();
  exeForm.append('file', new Blob(['MZ'], { type: 'application/octet-stream' }), 'malware.exe');
  const exeRes = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: exeForm });
  assert.equal(exeRes.status, 400);
  const exeBody = await exeRes.json();
  assert.equal(exeBody.code, 'INVALID_FILE_TYPE');

  const emptyForm = new FormData();
  emptyForm.append('file', new Blob([''], { type: 'text/csv' }), 'empty.csv');
  const emptyRes = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: emptyForm });
  assert.equal(emptyRes.status, 400);
  const emptyBody = await emptyRes.json();
  assert.equal(emptyBody.code, 'EMPTY_CSV');
});

test('Edge cases: 1-row CSV and all-text CSV work across all report endpoints', async () => {
  // 1-row CSV with no date column
  const oneRowForm = new FormData();
  oneRowForm.append('file', new Blob(['Category,Sales\nTech,500\n'], { type: 'text/csv' }), 'one-row.csv');
  const up1 = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: oneRowForm });
  assert.equal(up1.status, 200);
  const d1 = await up1.json();
  assert.equal(d1.rowCount, 1);

  const kpi1 = await fetch(`${baseUrl}/api/report/${d1.id}/kpis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(kpi1.status, 200);

  const trend1 = await fetch(`${baseUrl}/api/report/${d1.id}/trend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(trend1.status, 200);
  const t1Body = await trend1.json();
  assert.deepEqual(t1Body.periods, []);

  // All-text CSV
  const textForm = new FormData();
  textForm.append('file', new Blob(['Name,City\nAlice,NYC\nBob,LA\n'], { type: 'text/csv' }), 'all-text.csv');
  const up2 = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: textForm });
  assert.equal(up2.status, 200);
  const d2 = await up2.json();

  const kpi2 = await fetch(`${baseUrl}/api/report/${d2.id}/kpis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(kpi2.status, 200);
  const k2Body = await kpi2.json();
  assert.equal(k2Body.rowCount, 2);

  const ins2 = await fetch(`${baseUrl}/api/insights/${d2.id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(ins2.status, 200);
});

test('HTTP security tests: invalid id, SQL injection column, filter value, quality, export', async () => {
  const csv = [
    'Order ID,Order Date,Category,Region,Sales',
    '1,2024-01-05,Technology,West,1200',
    '2,2024-02-10,Furniture,East,800',
  ].join('\n');
  const form = new FormData();
  form.append('file', new Blob([csv], { type: 'text/csv' }), 'orders.csv');
  const sampleRes = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: form });
  assert.equal(sampleRes.status, 200);
  const sample = await sampleRes.json();

  // Invalid ID -> 400
  const badIdRes = await fetch(`${baseUrl}/api/quality/1; DROP TABLE x`);
  assert.equal(badIdRes.status, 400);

  // Unknown ID -> 404
  const missingIdRes = await fetch(`${baseUrl}/api/quality/999999`);
  assert.equal(missingIdRes.status, 404);

  // SQL injection column -> 400
  const badColRes = await fetch(`${baseUrl}/api/report/${sample.id}/kpis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metric: 'Sales"; DROP TABLE x; --' }),
  });
  assert.equal(badColRes.status, 400);

  // SQL injection filter value -> 200 with 0 rows
  const injFilterRes = await fetch(`${baseUrl}/api/report/${sample.id}/kpis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filters: { dimensions: { Region: ["South'; DROP TABLE x; --"] } },
    }),
  });
  assert.equal(injFilterRes.status, 200);
  const injBody = await injFilterRes.json();
  assert.equal(injBody.rowCount, 0);

  // Quality & Export
  const qualRes = await fetch(`${baseUrl}/api/quality/${sample.id}`);
  assert.equal(qualRes.status, 200);
  const qual = await qualRes.json();
  assert.equal(qual.totalRows, 2);

  const expRes = await fetch(`${baseUrl}/api/export/${sample.id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(expRes.status, 200);
  assert.ok(expRes.headers.get('content-type')?.includes('text/csv'));
  const csvText = await expRes.text();
  assert.ok(csvText.includes('Order ID'));
});

test('Supports TSV and JSON uploads via Pandas loader', async () => {
  const tsvForm = new FormData();
  tsvForm.append('file', new Blob(['Category\tSales\nTech\t400\nFurniture\t250\n'], { type: 'text/tab-separated-values' }), 'sales.tsv');
  const tsvRes = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: tsvForm });
  assert.equal(tsvRes.status, 200);
  const tsvBody = await tsvRes.json();
  assert.equal(tsvBody.rowCount, 2);

  const jsonForm = new FormData();
  jsonForm.append('file', new Blob([JSON.stringify([{ Category: 'Tech', Sales: 600 }, { Category: 'Books', Sales: 120 }])], { type: 'application/json' }), 'sales.json');
  const jsonRes = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: jsonForm });
  assert.equal(jsonRes.status, 200);
  const jsonBody = await jsonRes.json();
  assert.equal(jsonBody.rowCount, 2);
});
