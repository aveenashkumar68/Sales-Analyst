import React, { useEffect, useState } from 'react';
import { ShieldCheck, Copy, CheckCircle2 } from 'lucide-react';
import Card from '../components/Card.jsx';
import KpiItem from '../components/KpiItem.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { fetchQuality, getErrorMessage } from '../api/client.js';

export default function QualityPage({ dataset }) {
  const [quality, setQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!dataset?.id) return;
    setLoading(true);
    fetchQuality(dataset.id)
      .then(setQuality)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [dataset?.id]);

  if (loading) return <Card title="Data Quality"><Skeleton height={220} /></Card>;
  if (error) return <Card title="Data Quality"><div style={{ color: 'var(--accent-orange)' }}>{error}</div></Card>;

  return (
    <Card title="Data Quality Report">
      <div className="kpi-row">
        <KpiItem icon={CheckCircle2} color="green" label="Completeness" value={`${quality.completenessPct}%`} />
        <KpiItem icon={ShieldCheck} color="orange" label="Missing Cells" value={quality.totalMissing} />
        <KpiItem icon={Copy} color="yellow" label="Duplicate Rows" value={quality.duplicateRows} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {quality.columns.map((col) => (
          <div key={col.name}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
              <span>{col.name} <span className="type-badge" style={{ marginLeft: 8 }}>{col.type}</span></span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {col.missingCount} missing ({col.missingPct}%) • {col.uniqueCount.toLocaleString()} unique
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 999, background: 'var(--bg-card-raised)', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, col.missingPct)}%`,
                  background: col.missingPct > 0 ? 'var(--accent-orange)' : 'var(--accent-green)',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
