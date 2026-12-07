import { Router } from 'express';
import { requireUpload } from '../middleware/validate.js';
import { computeQualityReport } from '../services/quality.js';

const router = Router();

router.get('/:id', requireUpload, async (req, res, next) => {
  try {
    const report = await computeQualityReport(req.uploadMeta);
    return res.json(report);
  } catch (err) {
    return next(err);
  }
});

export default router;
