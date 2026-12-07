import { useState, useCallback, useEffect } from 'react';
import { fetchFilterOptions } from '../api/client.js';

export function useFilters(dataset) {
  const [metric, setMetric] = useState('');
  const [dimension, setDimension] = useState('');
  const [dateColumn, setDateColumn] = useState('');
  const [granularity, setGranularity] = useState('month');
  const [filters, setFilters] = useState({ dateRange: null, dimensions: {}, metricRange: null });
  const [options, setOptions] = useState({ dateBounds: null, metricBounds: [0, 100], dimensions: {} });

  useEffect(() => {
    if (!dataset?.columns) return;
    const firstMetric = dataset.columns.find((c) => c.role === 'metric')?.name || '';
    const firstDim = dataset.columns.find((c) => c.role === 'dimension')?.name || '';
    const firstDate = dataset.columns.find((c) => c.role === 'date')?.name || '';
    setMetric(firstMetric);
    setDimension(firstDim);
    setDateColumn(firstDate);
    setFilters({ dateRange: null, dimensions: {}, metricRange: null });
  }, [dataset]);

  useEffect(() => {
    if (!dataset?.id) return;
    let active = true;
    fetchFilterOptions(dataset.id, { metric, dateColumn })
      .then((res) => { if (active) setOptions(res); })
      .catch(() => {});
    return () => { active = false; };
  }, [dataset?.id, metric, dateColumn]);

  const toggleDimensionValue = useCallback((col, val) => {
    setFilters((prev) => {
      const current = prev.dimensions?.[col] || [];
      const exists = current.includes(val);
      const next = exists ? current.filter((v) => v !== val) : [...current, val];
      return { ...prev, dimensions: { ...prev.dimensions, [col]: next } };
    });
  }, []);

  const setDateRange = useCallback((dateRange) => {
    setFilters((prev) => ({ ...prev, dateRange }));
  }, []);

  const setMetricRange = useCallback((metricRange) => {
    setFilters((prev) => ({ ...prev, metricRange }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ dateRange: null, dimensions: {}, metricRange: null });
  }, []);

  return {
    metric, setMetric,
    dimension, setDimension,
    dateColumn, setDateColumn,
    granularity, setGranularity,
    filters, options,
    toggleDimensionValue, setDateRange, setMetricRange, resetFilters,
  };
}
