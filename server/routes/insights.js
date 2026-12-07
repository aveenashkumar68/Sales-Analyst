import { Router } from 'express';
import { requireUpload } from '../middleware/validate.js';
import { generateInsights } from '../services/insights.js';

const router = Router();

router.post('/:id', requireUpload, async (req, res, next) => {
  try {
    const result = await generateInsights(req.uploadMeta, req.body || {});
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
