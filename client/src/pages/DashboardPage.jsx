import React from 'react';
import { DollarSign, TrendingUp, Activity, AlertCircle, RotateCcw } from 'lucide-react';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import Skeleton from '../components/Skeleton.jsx';
import KpiItem from '../components/KpiItem.jsx';
import ShareBar from '../components/ShareBar.jsx';
import TrendChart from '../components/TrendChart.jsx';
import TransactionsCard from '../components/TransactionsCard.jsx';
import BlockChart from '../components/BlockChart.jsx';
import PieChartCard from '../components/PieChartCard.jsx';
import FilterPanel from '../components/FilterPanel.jsx';

export default function DashboardPage({ dataset, report, filterState }) {
  const { kpis, trend, share, top, loading, error, reload } = report;
  const {
    metric, setMetric,
    dimension, setDimension,
    granularity, setGranularity,
    filters, options,
    toggleDimensionValue, setDateRange, setMetricRange, resetFilters,
  } = filterState;

  if (error) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '32px 16px' }}>
          <div className="kpi-icon-circle orange" style={{ margin: '0 auto 16px' }}>
            <AlertCircle size={24} aria-hidden="true" />
          </div>
          <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>Could not load dashboard</div>
          <div style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>{error}</div>
          <Button variant="primary" onClick={reload}>Retry</Button>
        </div>
      </Card>
    );
  }

  const isEmpty = !loading && kpis && kpis.rowCount === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <Card title="Sales statistic">
        {loading && !kpis ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="kpi-row">
              <Skeleton height={64} />
              <Skeleton height={64} />
              <Skeleton height={64} />
            </div>
            <Skeleton height={220} />
          </div>
        ) : isEmpty ? (
          <div style={{ textAlign: 'center', padding: '40px 16px' }}>
            <div style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 16 }}>
              No rows match your current filters.
            </div>
            <Button variant="secondary" onClick={resetFilters}>
              <RotateCcw size={14} aria-hidden="true" />
              Reset filters
            </Button>
          </div>
        ) : (
          <>
            <div className="kpi-row">
              <KpiItem
                icon={DollarSign}
                color="orange"
                label={`Total ${kpis?.primaryMetric || 'Metric'}`}
                value={kpis?.totalPrimary ?? 0}
              />
              <KpiItem
                icon={TrendingUp}
                color="yellow"
                label={kpis?.secondaryMetric || 'Secondary'}
                value={kpis?.totalSecondary ?? 0}
              />
              <KpiItem
                icon={Activity}
                color="green"
                label={`Avg ${kpis?.primaryMetric || 'Metric'}`}
                value={kpis?.averagePrimary ?? 0}
              />
            </div>

            <ShareBar items={share?.items || []} />

            <div className="trend-and-tx">
              <TrendChart trend={trend} metricLabel={kpis?.primaryMetric || 'Metric'} />
              <TransactionsCard
                rowCount={kpis?.rowCount ?? 0}
                periodCount={trend?.periods?.length ?? 0}
                granularity={granularity}
              />
            </div>
          </>
        )}
      </Card>

      <div className="dashboard-bottom-grid">
        <div className="col-span-6">
          <BlockChart items={share?.items || []} dimensionLabel={dimension || 'Category'} />
        </div>
        <div className="col-span-6">
          <PieChartCard
            items={top?.items || []}
            dimensionLabel={dimension || 'Category'}
            metricLabel={kpis?.primaryMetric || 'Value'}
          />
        </div>
        <div className="col-span-12">
          <FilterPanel
            columns={dataset?.columns || []}
            metric={metric}
            setMetric={setMetric}
            dimension={dimension}
            setDimension={setDimension}
            granularity={granularity}
            setGranularity={setGranularity}
            filters={filters}
            options={options}
            onToggleDimension={toggleDimensionValue}
            onDateChange={setDateRange}
            onMetricRangeChange={setMetricRange}
            onReset={resetFilters}
          />
        </div>
      </div>
    </div>
  );
}
