import React from 'react';
import Card from '../components/Card.jsx';
import Skeleton from '../components/Skeleton.jsx';

const ACCENT_MAP = {
  orange: 'var(--accent-orange)',
  yellow: 'var(--accent-yellow)',
  green: 'var(--accent-green)',
  purple: 'var(--accent-purple)',
};

export default function InsightsPage({ report }) {
  const { insights = [], loading } = report;

  return (
    <Card title="Automated Insights">
      {loading && !insights.length ? (
        <Skeleton height={160} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {insights.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 14,
                padding: '14px 16px',
                borderRadius: 'var(--radius-control)',
                background: 'var(--bg-card-raised)',
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: ACCENT_MAP[item.accent] || 'var(--accent-purple)',
                  marginTop: 6,
                  flexShrink: 0,
                }}
                aria-hidden="true"
              />
              <div>
                <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {item.detail}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
