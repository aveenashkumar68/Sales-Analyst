import React, { useState } from 'react';
import { ArrowRight, AlertCircle } from 'lucide-react';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import { saveRoles, getErrorMessage } from '../api/client.js';

const ROLES = ['date', 'metric', 'dimension', 'id', 'text'];

export default function RolesPage({ dataset, onRolesConfirmed }) {
  const [roleMap, setRoleMap] = useState(() =>
    Object.fromEntries((dataset?.columns || []).map((c) => [c.name, c.role]))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleConfirm() {
    setSaving(true);
    setError(null);
    try {
      const res = await saveRoles(dataset.id, roleMap);
      onRolesConfirmed(res.columns);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <Card
        title="Confirm Column Roles"
        action={
          <Button variant="primary" disabled={saving} onClick={handleConfirm}>
            {saving ? 'Saving...' : 'Build dashboard'}
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        }
      >
        {error && (
          <div
            role="alert"
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 'var(--radius-control)',
              background: 'rgba(255, 74, 28, 0.12)',
              border: '1px solid var(--accent-orange)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <AlertCircle size={16} color="var(--accent-orange)" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Column</th>
                <th>DuckDB Type</th>
                <th>Missing</th>
                <th>Unique</th>
                <th>Assigned Role</th>
              </tr>
            </thead>
            <tbody>
              {(dataset?.columns || []).map((col) => (
                <tr key={col.name}>
                  <td style={{ fontWeight: 500 }}>{col.name}</td>
                  <td><span className="type-badge">{col.type}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {col.missingCount} ({col.missingPct}%)
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {col.uniqueCount.toLocaleString()}
                  </td>
                  <td>
                    <select
                      aria-label={`Role for ${col.name}`}
                      className="input-control"
                      style={{ width: 140, padding: '6px 10px' }}
                      value={roleMap[col.name] || col.role}
                      onChange={(e) => setRoleMap((prev) => ({ ...prev, [col.name]: e.target.value }))}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Sample Preview (First 5 Rows)">
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {(dataset?.columns || []).map((col) => (
                  <th key={col.name}>{col.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(dataset?.sampleRows || []).map((row, idx) => (
                <tr key={idx}>
                  {(dataset?.columns || []).map((col) => (
                    <td key={col.name} style={{ color: 'var(--text-secondary)' }}>
                      {row[col.name] !== null && row[col.name] !== undefined ? String(row[col.name]) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
