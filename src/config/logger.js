import pino from 'pino';
import { env } from './env.js';

export const logger = pino({
  level: env.isTest ? 'silent' : env.LOG_LEVEL,
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]', '*.otp', '*.password'],
    censor: '[redacted]',
  },
  base: { service: 'wardro-api' },
  timestamp: pino.stdTimeFunctions.isoTime,
});
