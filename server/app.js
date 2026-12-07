import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import healthRouter from './routes/health.js';
import uploadRouter from './routes/upload.js';
import rolesRouter from './routes/roles.js';
import reportRouter from './routes/report.js';
import qualityRouter from './routes/quality.js';
import insightsRouter from './routes/insights.js';
import exportRouter from './routes/export.js';
import { errorHandler } from './middleware/error-handler.js';

export function createApp() {
  const app = express();
  const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
  const rateMax = Number(process.env.RATE_LIMIT_MAX) || 100;

  app.use(cors({ origin: CLIENT_URL }));
  app.use(express.json({ limit: '1mb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: rateMax,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        error: 'Too many requests. Please wait a few minutes and try again.',
        code: 'RATE_LIMITED',
      });
    },
  });

  app.use('/api', apiLimiter);

  app.use('/api/health', healthRouter);
  app.use('/api/upload', uploadRouter);
  app.use('/api/roles', rolesRouter);
  app.use('/api/report', reportRouter);
  app.use('/api/quality', qualityRouter);
  app.use('/api/insights', insightsRouter);
  app.use('/api/export', exportRouter);

  app.use(errorHandler);
  return app;
}
