import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Table } from 'lucide-react';
import Button from './Button.jsx';

function CapsuleBarShape(props) {
  const { x, y, width, height, fill } = props;
  if (!height || height <= 0) return null;
  const r = Math.min(14, width / 2, height / 2);
  return <rect x={x} y={y} width={width} height={height} rx={r} ry={r} fill={fill} />;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'var(--bg-card-raised)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '12px',
        padding: '10px 14px',
        fontSize: '12px',
      }}
    >
      <div style={{ color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: entry.color,
              display: 'inline-block',
            }}
          />
          <span style={{ color: 'var(--text-secondary)' }}>{entry.name}:</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            {Number(entry.value).toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function TrendChart({ trend, metricLabel = 'Value' }) {
  const [asTable, setAsTable] = useState(false);
  const periods = trend?.periods || [];

  if (!periods.length) {
    return (
      <div style={{ padding: '32px 0', color: 'var(--text-muted)', textAlign: 'center' }}>
        No date column or time-series data available for trend chart.
      </div>
    );
  }

  const chartData = periods.map((p) => ({
    period: p.period,
    purpleBase: Number((p.segmentA * 0.65).toFixed(2)),
    purpleTop: Number((p.segmentA * 0.35).toFixed(2)),
    yellowBase: Number((p.segmentB * 0.65).toFixed(2)),
    yellowTop: Number((p.segmentB * 0.35).toFixed(2)),
    total: p.total,
  }));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
        <Button variant="ghost" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable}>
          <Table size={14} aria-hidden="true" />
          {asTable ? 'View as chart' : 'View as table'}
        </Button>
      </div>

      {asTable ? (
        <div className="data-table-wrap">
          <table className="data-table" aria-label={`${metricLabel} trend data`}>
            <thead>
              <tr>
                <th>Period</th>
                <th>Primary Segment</th>
                <th>Secondary Segment</th>
                <th>Total {metricLabel}</th>
              </tr>
            </thead>
            <tbody>
              {periods.map((p) => (
                <tr key={p.period}>
                  <td>{p.period}</td>
                  <td>{p.segmentA.toLocaleString()}</td>
                  <td>{p.segmentB.toLocaleString()}</td>
                  <td>{p.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ width: '100%', height: 240 }} role="img" aria-label={`Trend chart of ${metricLabel} over ${periods.length} periods`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={8} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid
                horizontal={false}
                vertical
                strokeDasharray="4 4"
                stroke="var(--border-subtle)"
              />
              <XAxis
                dataKey="period"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              {trend?.average > 0 && (
                <ReferenceLine
                  y={trend.average / 2}
                  stroke="var(--text-muted)"
                  strokeDasharray="4 4"
                />
              )}
              <Bar
                dataKey="purpleBase"
                name="Top Segment"
                stackId="purple"
                fill="var(--accent-purple)"
                barSize={24}
                shape={<CapsuleBarShape />}
              />
              <Bar
                dataKey="purpleTop"
                name="Top Segment (Peak)"
                stackId="purple"
                fill="var(--accent-purple-light)"
                barSize={24}
                shape={<CapsuleBarShape />}
              />
              <Bar
                dataKey="yellowBase"
                name="Second Segment"
                stackId="yellow"
                fill="var(--accent-yellow)"
                barSize={24}
                shape={<CapsuleBarShape />}
              />
              <Bar
                dataKey="yellowTop"
                name="Second Segment (Peak)"
                stackId="yellow"
                fill="var(--accent-yellow-light)"
                barSize={24}
                shape={<CapsuleBarShape />}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
