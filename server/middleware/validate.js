import { validateId } from '../utils/safe-column.js';
import { getUpload } from '../services/db.js';

/**
 * Validates :id param and attaches req.uploadMeta.
 */
export function requireUpload(req, _res, next) {
  try {
    const id = validateId(req.params.id);
    const meta = getUpload(id);
    if (!meta) {
      const err = new Error('Upload session not found or expired.');
      err.status = 404;
      err.code = 'UPLOAD_NOT_FOUND';
      return next(err);
    }
    req.uploadId = id;
    req.uploadMeta = meta;
    return next();
  } catch (err) {
    return next(err);
  }
}
