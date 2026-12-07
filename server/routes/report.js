import { Router } from 'express';
import { requireUpload } from '../middleware/validate.js';
import { getCached, makeCacheKey, setCached } from '../services/cache.js';
import { queryFilterOptions, queryKpis, queryShare, queryTop, queryTrend } from '../services/query-builder.js';

const router = Router();

function cachedReportHandler(endpointName, queryFn) {
  return async (req, res, next) => {
    try {
      const body = req.body || {};
      const key = makeCacheKey(req.uploadId, endpointName, body);
      const cached = getCached(key);
      if (cached) return res.json(cached);

      const data = await queryFn(req.uploadMeta, body);
      setCached(key, data);
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  };
}

router.post('/:id/kpis', requireUpload, cachedReportHandler('kpis', queryKpis));
router.post('/:id/trend', requireUpload, cachedReportHandler('trend', queryTrend));
router.post('/:id/top', requireUpload, cachedReportHandler('top', queryTop));
router.post('/:id/share', requireUpload, cachedReportHandler('share', queryShare));
router.post('/:id/filters', requireUpload, cachedReportHandler('filters', queryFilterOptions));

export default router;
