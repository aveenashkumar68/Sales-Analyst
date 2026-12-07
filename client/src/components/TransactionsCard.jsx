import React from 'react';
import Card from './Card.jsx';

export default function TransactionsCard({ rowCount = 0, periodCount = 0, granularity = 'month' }) {
  const formattedCount = rowCount >= 1000
    ? `${(rowCount / 1000).toFixed(1)}K`
    : rowCount.toLocaleString();

  const unit = granularity === 'day' ? 'days' : granularity === 'year' ? 'years' : 'months';
  const subtitle = periodCount > 0 ? `${periodCount} ${unit}` : 'Filtered rows';

  return (
    <Card outlined className="transactions-card">
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', minHeight: 160 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--text-primary)' }}>
            Transactions
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            {subtitle}
          </div>
        </div>
        <div style={{ fontSize: 38, fontWeight: 500, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
          {formattedCount}
        </div>
      </div>
    </Card>
  );
}
