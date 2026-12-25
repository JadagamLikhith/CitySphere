import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { AppEnv } from './config/env.js';
import { createErrorHandler, notFoundHandler } from './middleware/error-handler.js';
import { requestIdMiddleware } from './middleware/request-id.js';

export interface AppDependencies {
  readonly env: AppEnv;
  readonly pingDatabase?: () => Promise<boolean>;
}

export function createApp(deps: AppDependencies): Express {
  const { env, pingDatabase } = deps;
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(requestIdMiddleware);
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/v1/health', async (_req, res) => {
    const database = pingDatabase ? ((await pingDatabase()) ? 'ok' : 'unavailable') : 'unchecked';
    const healthy = database !== 'unavailable';
    res.status(healthy ? 200 : 503).json({
      data: {
        status: healthy ? 'ok' : 'degraded',
        service: 'citysphere-backend',
        version: '0.1.0',
        database,
        timestamp: new Date().toISOString(),
      },
      requestId: res.locals['requestId'],
    });
  });

  app.use(notFoundHandler);
  app.use(createErrorHandler(env.nodeEnv === 'production'));

  return app;
}
