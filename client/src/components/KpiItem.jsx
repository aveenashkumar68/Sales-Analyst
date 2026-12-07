import React from 'react';

export default function KpiItem({ icon: Icon, color = 'orange', label, value, prefix = '' }) {
  const formatted = typeof value === 'number'
    ? value.toLocaleString(undefined, { maximumFractionDigits: 2 })
    : value;

  return (
    <div className="kpi-item">
      <div className={`kpi-icon-circle ${color}`} aria-hidden="true">
        <Icon size={24} />
      </div>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">
          {prefix && <span className="kpi-prefix">{prefix}</span>}
          {formatted}
        </div>
      </div>
    </div>
  );
}
