import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Sector } from 'recharts';
import { Table } from 'lucide-react';
import Card from './Card.jsx';
import Button from './Button.jsx';

const PIE_COLORS = [
  'var(--accent-yellow)',
  'var(--accent-orange)',
  'var(--accent-purple)',
  'var(--accent-green)',
  'var(--accent-purple-light)',
  'var(--accent-yellow-light)',
];

function ActivePieSlice(props) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 2}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        stroke="var(--bg-app)"
        strokeWidth={2}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 11}
        outerRadius={outerRadius + 14}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.45}
      />
    </g>
  );
}

export default function PieChartCard({ items = [], dimensionLabel = 'Category', metricLabel = 'Value' }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const [asTable, setAsTable] = useState(false);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <Card
      title={`${dimensionLabel} Share (Pie)`}
      action={
        items.length > 0 && (
          <Button variant="ghost" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable}>
            <Table size={14} aria-hidden="true" />
            {asTable ? 'Chart' : 'Table'}
          </Button>
        )
      }
    >
      {!items.length ? (
        <div style={{ color: 'var(--text-muted)', padding: '24px 0' }}>
          No dimension column available for pie chart.
        </div>
      ) : asTable ? (
        <div className="data-table-wrap">
          <table className="data-table" aria-label={`${dimensionLabel} pie share table`}>
            <thead>
              <tr>
                <th>{dimensionLabel}</th>
                <th>{metricLabel}</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.name}>
                  <td>{item.name}</td>
                  <td>{item.value.toLocaleString()}</td>
                  <td>{item.sharePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="pie-card-grid">
          <div style={{ position: 'relative', width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                  stroke="none"
                  activeIndex={activeIndex ?? undefined}
                  activeShape={<ActivePieSlice />}
                  onMouseEnter={(_, idx) => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  {items.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      opacity={activeIndex === null || activeIndex === idx ? 1 : 0.38}
                      style={{ cursor: 'pointer', transition: 'opacity 0.15s ease' }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="pie-center-label" aria-hidden="true">
              <div className="pie-center-pct">
                {activeItem ? `${activeItem.sharePct}%` : `${items[0]?.sharePct ?? 0}%`}
              </div>
              <div className="pie-center-name" title={activeItem ? activeItem.name : items[0]?.name}>
                {activeItem ? activeItem.name : items[0]?.name}
              </div>
              <div className="pie-center-val">
                {(activeItem ? activeItem.value : items[0]?.value ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
          </div>

          <div className="pie-legend">
            {items.map((item, idx) => {
              const isHovered = activeIndex === idx;
              return (
                <div
                  key={item.name}
                  className={`pie-legend-row ${isHovered ? 'hovered' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: PIE_COLORS[idx % PIE_COLORS.length],
                        flexShrink: 0,
                      }}
                    />
                    <span className="pie-legend-name" title={item.name}>{item.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                      {item.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{item.sharePct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
