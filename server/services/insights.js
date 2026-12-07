import { queryAll } from './db.js';
import { queryShare, queryTrend, queryKpis } from './query-builder.js';

/**
 * Generates rule-based plain-English insights from the current dataset and filters.
 */
export async function generateInsights(meta, body = {}) {
  const insights = [];
  const kpis = await queryKpis(meta, body);
  const share = await queryShare(meta, body);
  const trend = await queryTrend(meta, body);

  const metricLabel = kpis.primaryMetric || 'value';
  const dimLabel = body.dimension || meta.columns.find((c) => meta.roles[c.name] === 'dimension')?.name;

  if (share.items.length > 0 && dimLabel) {
    const topSumPct = share.items.reduce((acc, item) => acc + item.sharePct, 0);
    const top1 = share.items[0];
    insights.push({
      accent: 'yellow',
      title: `Top ${share.items.length} ${dimLabel} values drove ${topSumPct.toFixed(1)}% of ${metricLabel}`,
      detail: `${top1.name} leads with ${top1.sharePct}% (${formatNum(top1.value)}) across ${top1.count.toLocaleString()} records.`,
    });
  }

  if (trend.periods.length >= 2) {
    const peak = trend.periods.reduce((best, cur) => (cur.total > best.total ? cur : best), trend.periods[0]);
    const first = trend.periods[0];
    const last = trend.periods[trend.periods.length - 1];
    const changePct = first.total > 0 ? ((last.total - first.total) / first.total) * 100 : 0;

    insights.push({
      accent: 'purple',
      title: `Peak ${metricLabel} occurred in ${peak.period}`,
      detail: `Reached ${formatNum(peak.total)}, compared to the period average of ${formatNum(trend.average)}.`,
    });

    const direction = changePct >= 0 ? 'up' : 'down';
    insights.push({
      accent: changePct >= 0 ? 'green' : 'orange',
      title: `${metricLabel} is trending ${direction} by ${Math.abs(changePct).toFixed(1)}%`,
      detail: `Moved from ${formatNum(first.total)} in ${first.period} to ${formatNum(last.total)} in ${last.period}.`,
    });
  }

  if (kpis.rowCount > 0 && kpis.primaryMetric) {
    insights.push({
      accent: 'orange',
      title: `Average ${metricLabel} per record is ${formatNum(kpis.averagePrimary)}`,
      detail: `Calculated across ${kpis.rowCount.toLocaleString()} filtered rows totaling ${formatNum(kpis.totalPrimary)}.`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      accent: 'purple',
      title: 'No numeric or date insights available for current selection',
      detail: 'Try assigning at least one metric and dimension column on the Roles page.',
    });
  }

  return { insights };
}

function formatNum(n) {
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
}
