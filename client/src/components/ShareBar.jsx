import React from 'react';

const SEGMENT_COLORS = ['var(--accent-yellow)', 'var(--accent-green)', 'var(--accent-purple)'];

export default function ShareBar({ items = [] }) {
  if (!items.length) return null;

  const topThree = items.slice(0, 3);
  const totalShare = topThree.reduce((s, i) => s + (i.sharePct || 0), 0) || 1;
  const colsTemplate = topThree.map((i) => `${Math.max(i.sharePct, 12)}fr`).join(' ');

  return (
    <div className="share-bar-wrap" aria-label="Top category share breakdown">
      <div className="share-labels" style={{ gridTemplateColumns: colsTemplate }}>
        {topThree.map((item) => (
          <div key={item.name} className="share-label-item">
            <div className="share-name" title={item.name}>{item.name}</div>
            <div className="share-meta">
              {item.sharePct}% / {item.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
        ))}
      </div>
      <div className="share-track">
        {topThree.map((item, idx) => (
          <div
            key={item.name}
            className="share-segment"
            style={{
              width: `${(item.sharePct / totalShare) * 100}%`,
              backgroundColor: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
            }}
            title={`${item.name}: ${item.sharePct}%`}
          />
        ))}
      </div>
    </div>
  );
}
