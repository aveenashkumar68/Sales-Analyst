import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { profileUploadedCsv } from '../services/profiler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../uploads');

const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    await fs.mkdir(uploadsDir, { recursive: true });
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const ext = path.extname(file.originalname).toLowerCase() || '.csv';
    cb(null, `upload-${unique}${ext}`);
  },
});

const ALLOWED_EXTENSIONS = new Set(['.csv', '.tsv', '.xlsx', '.xls', '.json']);

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      const err = new Error('Unsupported file type. Allowed formats: .csv, .tsv, .xlsx, .xls, .json.');
      err.status = 400;
      err.code = 'INVALID_FILE_TYPE';
      return cb(err);
    }
    return cb(null, true);
  },
});

const router = Router();

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      const err = new Error('No CSV file was uploaded.');
      err.status = 400;
      err.code = 'MISSING_FILE';
      return next(err);
    }
    const result = await profileUploadedCsv(req.file.path, req.file.originalname);
    return res.json(result);
  } catch (err) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    return next(err);
  }
});

export default router;
