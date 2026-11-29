import 'dotenv/config';
import cookieParser from 'cookie-parser';
import express from 'express';
import { applySecurityHeaders, requireCsrfProtection } from './middleware.ts';
import { aiRouter } from './routes/ai.ts';
import { authRouter } from './routes/auth.ts';
import { notesRouter } from './routes/notes.ts';
import { schoolsRouter } from './routes/schools.ts';

export function createApiApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(applySecurityHeaders);
  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api', requireCsrfProtection, authRouter);
  app.use('/api', requireCsrfProtection, schoolsRouter);
  app.use('/api', requireCsrfProtection, notesRouter);
  app.use('/api', requireCsrfProtection, aiRouter);

  return app;
}
