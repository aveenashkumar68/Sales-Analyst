import { Router } from 'express';
import { requireUpload } from '../middleware/validate.js';
import { validateRoles } from '../services/roles.js';
import { invalidateUploadCache } from '../services/cache.js';

const router = Router();

router.post('/:id', requireUpload, (req, res, next) => {
  try {
    const allowed = req.uploadMeta.columns.map((c) => c.name);
    const roles = validateRoles(req.body?.roles, allowed);
    req.uploadMeta.roles = { ...req.uploadMeta.roles, ...roles };
    req.uploadMeta.columns = req.uploadMeta.columns.map((col) => ({
      ...col,
      role: req.uploadMeta.roles[col.name],
    }));
    invalidateUploadCache(req.uploadId);
    return res.json({ id: req.uploadId, roles: req.uploadMeta.roles, columns: req.uploadMeta.columns });
  } catch (err) {
    return next(err);
  }
});

export default router;
