import React, { useState } from 'react';
import { Layers, Package, Tag, Table } from 'lucide-react';
import Card from './Card.jsx';
import Button from './Button.jsx';

const BLOCK_STYLES = [
  { colorClass: 'yellow', Icon: Layers },
  { colorClass: 'orange', Icon: Package },
  { colorClass: 'purple', Icon: Tag },
];

export default function BlockChart({ items = [], dimensionLabel = 'Breakdown' }) {
  const [asTable, setAsTable] = useState(false);
  const topThree = items.slice(0, 3);
  const maxPct = topThree[0]?.sharePct || 1;

  return (
    <Card
      title={`${dimensionLabel} Breakdown`}
      action={
        topThree.length > 0 && (
          <Button variant="ghost" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable}>
            <Table size={14} aria-hidden="true" />
            {asTable ? 'Blocks' : 'Table'}
          </Button>
        )
      }
    >
      {!topThree.length ? (
        <div style={{ color: 'var(--text-muted)', padding: '24px 0' }}>
          No dimension column available for breakdown.
        </div>
      ) : asTable ? (
        <div className="data-table-wrap">
          <table className="data-table" aria-label={`${dimensionLabel} share table`}>
            <thead>
              <tr>
                <th>{dimensionLabel}</th>
                <th>Value</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {topThree.map((item) => (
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
        <div className="block-chart-grid">
          <div className="block-stats">
            {topThree.map((item) => (
              <div key={item.name}>
                <div className="block-stat-name">{item.name}</div>
                <div className="block-stat-val">
                  {item.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
              </div>
            ))}
          </div>

          <div className="block-visual" role="img" aria-label={`Top 3 ${dimensionLabel} share: ${topThree.map((i) => `${i.name} ${i.sharePct}%`).join(', ')}`}>
            {topThree.map((item, idx) => {
              const { colorClass, Icon } = BLOCK_STYLES[idx % BLOCK_STYLES.length];
              const heightPx = Math.max(76, Math.round((item.sharePct / maxPct) * 190));
              return (
                <div
                  key={item.name}
                  className={`stepped-block ${colorClass}`}
                  style={{ height: `${heightPx}px` }}
                  title={`${item.name}: ${item.sharePct}%`}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span style={{ fontSize: 16 }}>{item.sharePct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
