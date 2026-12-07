import { Router } from 'express';
import { requireUpload } from '../middleware/validate.js';
import { exportFilteredCsv } from '../services/query-builder.js';

const router = Router();

router.post('/:id', requireUpload, async (req, res, next) => {
  try {
    const csv = await exportFilteredCsv(req.uploadMeta, req.body || {});
    const baseName = req.uploadMeta.fileName.replace(/\.csv$/i, '').replace(/[^a-zA-Z0-9._-]/g, '_');
    const safeName = `${baseName || 'export'}-filtered.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
});

export default router;
