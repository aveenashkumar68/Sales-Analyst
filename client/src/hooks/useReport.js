import { useState, useEffect, useCallback } from 'react';
import { fetchKpis, fetchTrend, fetchShare, fetchInsights, getErrorMessage } from '../api/client.js';

export function useReport(datasetId, queryPayload) {
  const [data, setData] = useState({ kpis: null, trend: null, share: null, insights: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => setReloadTick((t) => t + 1), []);

  useEffect(() => {
    if (!datasetId) return;
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchKpis(datasetId, queryPayload),
      fetchTrend(datasetId, queryPayload),
      fetchShare(datasetId, queryPayload),
      fetchInsights(datasetId, queryPayload),
    ])
      .then(([kpis, trend, share, ins]) => {
        if (!active) return;
        setData({ kpis, trend, share, insights: ins.insights || [] });
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [datasetId, JSON.stringify(queryPayload), reloadTick]);

  return { ...data, loading, error, reload };
}
