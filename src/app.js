import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { ensureDb } from './config/db.js';
import { apiLimiter } from './middlewares/rateLimit.js';
import { errorHandler, notFound } from './middlewares/error.js';
import apiRoutes from './routes/index.js';
import webhookRoutes from './modules/orders/webhook.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);

  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const id = req.headers['x-request-id'] || crypto.randomUUID();
        res.setHeader('x-request-id', id);
        return id;
      },
      autoLogging: { ignore: (req) => req.url === '/health' },
    }),
  );

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || env.corsOrigins.includes(origin)) return cb(null, true);
        cb(null, false);
      },
      credentials: true,
      exposedHeaders: ['x-request-id'],
    }),
  );
  app.use(compression());

  app.get('/health', (_req, res) => {
    const dbUp = mongoose.connection.readyState === 1;
    res.status(dbUp ? 200 : 503).json({ status: dbUp ? 'ok' : 'degraded', db: dbUp, uptime: process.uptime() });
  });

  // Webhooks need the raw body for signature verification, so they mount before the JSON parser.
  app.use('/api/v1/webhooks', express.raw({ type: 'application/json', limit: '1mb' }), webhookRoutes);

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());

  if (!env.cloudinaryEnabled) {
    app.use('/uploads', express.static(path.resolve('uploads'), { maxAge: '7d', immutable: true }));
  }

  app.use('/api/v1', apiLimiter, apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

/**
 * Default export for serverless hosts (Vercel) that import this module as the entrypoint.
 * Long-running deployments use src/server.js instead, which calls createApp() directly.
 */
let app;
export default async function handler(req, res) {
  try {
    await ensureDb();
  } catch (err) {
    logger.error({ err }, 'MongoDB connection failed');
    res.statusCode = 503;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: { code: 'DB_UNAVAILABLE', message: 'Service temporarily unavailable' } }));
    return;
  }
  app ||= createApp();
  return app(req, res);
}
