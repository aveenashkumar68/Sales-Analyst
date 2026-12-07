import React from 'react';
import { RotateCcw } from 'lucide-react';
import Card from './Card.jsx';
import Button from './Button.jsx';

export default function FilterPanel({
  columns = [],
  metric,
  setMetric,
  dimension,
  setDimension,
  granularity,
  setGranularity,
  filters,
  options,
  onToggleDimension,
  onDateChange,
  onMetricRangeChange,
  onReset,
}) {
  const metricCols = columns.filter((c) => c.role === 'metric');
  const dimCols = columns.filter((c) => c.role === 'dimension');
  const [minBound, maxBound] = options?.metricBounds || [0, 100];
  const currentRange = filters.metricRange || [minBound, maxBound];
  const currentDateRange = filters.dateRange || options?.dateBounds || ['', ''];

  return (
    <Card
      title="Filters"
      action={
        <Button variant="ghost" onClick={onReset}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset
        </Button>
      }
    >
      <div className="date-pair" style={{ marginBottom: '16px' }}>
        <div>
          <label className="filter-label" htmlFor="metric-select">Metric</label>
          <select
            id="metric-select"
            className="input-control"
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
          >
            {metricCols.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="filter-label" htmlFor="dim-select">Breakdown</label>
          <select
            id="dim-select"
            className="input-control"
            value={dimension}
            onChange={(e) => setDimension(e.target.value)}
          >
            {dimCols.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="granularity-select">Trend Granularity</label>
        <select
          id="granularity-select"
          className="input-control"
          value={granularity}
          onChange={(e) => setGranularity(e.target.value)}
        >
          <option value="day">Day</option>
          <option value="month">Month</option>
          <option value="year">Year</option>
        </select>
      </div>

      {options?.dateBounds && (
        <div className="filter-group">
          <span className="filter-label">Date Range</span>
          <div className="date-pair">
            <input
              type="date"
              aria-label="Start date"
              className="input-control"
              value={currentDateRange[0] || ''}
              min={options.dateBounds[0]}
              max={options.dateBounds[1]}
              onChange={(e) => onDateChange([e.target.value, currentDateRange[1] || options.dateBounds[1]])}
            />
            <input
              type="date"
              aria-label="End date"
              className="input-control"
              value={currentDateRange[1] || ''}
              min={options.dateBounds[0]}
              max={options.dateBounds[1]}
              onChange={(e) => onDateChange([currentDateRange[0] || options.dateBounds[0], e.target.value])}
            />
          </div>
        </div>
      )}

      {metric && (
        <div className="filter-group">
          <span className="filter-label">
            {metric} Range ({minBound.toLocaleString()} – {maxBound.toLocaleString()})
          </span>
          <div className="date-pair">
            <input
              type="number"
              aria-label="Minimum metric value"
              className="input-control"
              value={currentRange[0]}
              onChange={(e) => onMetricRangeChange([Number(e.target.value), currentRange[1]])}
            />
            <input
              type="number"
              aria-label="Maximum metric value"
              className="input-control"
              value={currentRange[1]}
              onChange={(e) => onMetricRangeChange([currentRange[0], Number(e.target.value)])}
            />
          </div>
        </div>
      )}

      {Object.entries(options?.dimensions || {}).slice(0, 2).map(([dimCol, values]) => {
        const selected = filters.dimensions?.[dimCol] || [];
        return (
          <div key={dimCol} className="filter-group">
            <span className="filter-label">{dimCol}</span>
            <div className="chip-list">
              {values.slice(0, 12).map((val) => {
                const isSelected = selected.includes(val);
                return (
                  <button
                    key={val}
                    type="button"
                    className={`chip ${isSelected ? 'selected' : ''}`}
                    onClick={() => onToggleDimension(dimCol, val)}
                    aria-pressed={isSelected}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </Card>
  );
}
