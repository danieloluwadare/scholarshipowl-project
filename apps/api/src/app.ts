import express, { type Express } from 'express';
import cors, { type CorsOptions } from 'cors';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { programsRouter } from './routes/programs.js';
import { profilesRouter } from './routes/profiles.js';
import { checklistRouter } from './routes/checklist.js';
import { readinessRouter } from './routes/readiness.js';
import { timelineRouter } from './routes/timeline.js';

/**
 * CORS policy:
 *   - In production, the `CORS_ORIGIN` env var must be set (single origin
 *     or comma-separated allowlist).
 *   - In development, we accept any localhost / 127.0.0.1 origin so the UI
 *     can run on any free port without re-configuring the API.
 */
function resolveCorsOrigin(): CorsOptions['origin'] {
  const fromEnv = process.env.CORS_ORIGIN;
  if (fromEnv) {
    const allowlist = fromEnv.split(',').map((s) => s.trim()).filter(Boolean);
    return (origin, cb) => {
      if (!origin || allowlist.includes(origin)) return cb(null, true);
      cb(new Error(`Origin ${origin} not allowed by CORS`));
    };
  }
  const localhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
  return (origin, cb) => {
    if (!origin || localhost.test(origin)) return cb(null, true);
    cb(new Error(`Origin ${origin} not allowed by CORS`));
  };
}

/**
 * Express application factory. Exported so tests can spin up the app
 * without binding a port.
 */
export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: resolveCorsOrigin() }));
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/programs', programsRouter);
  app.use('/api/profiles', profilesRouter);
  app.use('/api/profiles', checklistRouter);
  app.use('/api/profiles', readinessRouter);
  app.use('/api/profiles', timelineRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
