import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const COOKIE_NAMES = { user: 'wr_rt', admin: 'wa_rt' };

export function signAccessToken({ sub, typ, role }) {
  return jwt.sign({ sub: String(sub), typ, role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL,
    issuer: 'wardro',
    audience: typ,
  });
}

export function verifyAccessToken(token, typ) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, { issuer: 'wardro', audience: typ });
}

export function clearCookieOptions(typ) {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    domain: env.COOKIE_DOMAIN || undefined,
    path: typ === 'admin' ? '/api/v1/admin/auth' : '/api/v1/auth',
  };
}

export function refreshCookieOptions(typ) {
  return { ...clearCookieOptions(typ), maxAge: env.REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000 };
}
