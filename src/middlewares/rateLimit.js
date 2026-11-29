import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const handler = (_req, res) =>
  res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many requests, please slow down.' } });

const make = (windowMs, limit) =>
  rateLimit({
    windowMs,
    limit: env.isTest ? 10_000 : limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler,
  });

export const apiLimiter = make(60 * 1000, 300);
export const otpSendLimiter = make(10 * 60 * 1000, 5);
export const otpVerifyLimiter = make(10 * 60 * 1000, 15);
export const adminLoginLimiter = make(15 * 60 * 1000, 20);
export const writeLimiter = make(60 * 1000, 60);
