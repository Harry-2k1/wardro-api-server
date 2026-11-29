import { env } from '../config/env.js';
import { RefreshToken } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { randomToken, sha256 } from '../utils/helpers.js';
import { clearCookieOptions, COOKIE_NAMES, refreshCookieOptions, signAccessToken } from '../utils/tokens.js';

export async function issueSession(req, res, { subject, typ, role }) {
  const raw = randomToken();
  await RefreshToken.create({
    tokenHash: sha256(raw),
    subject,
    typ,
    expiresAt: new Date(Date.now() + env.REFRESH_TTL_DAYS * 86_400_000),
    userAgent: req.headers['user-agent']?.slice(0, 200),
    ip: req.ip,
  });
  res.cookie(COOKIE_NAMES[typ], raw, refreshCookieOptions(typ));
  return signAccessToken({ sub: subject, typ, role });
}

/**
 * Rotates the refresh token. Presenting an already-revoked token revokes every
 * session for that subject, which limits the damage of a stolen cookie.
 */
export async function rotateSession(req, res, typ) {
  const raw = req.cookies?.[COOKIE_NAMES[typ]];
  if (!raw) throw ApiError.unauthorized('No session');

  const doc = await RefreshToken.findOne({ tokenHash: sha256(raw), typ });
  if (!doc || doc.expiresAt < new Date()) {
    res.clearCookie(COOKIE_NAMES[typ], clearCookieOptions(typ));
    throw ApiError.unauthorized('Session expired');
  }
  if (doc.revokedAt) {
    await RefreshToken.updateMany({ subject: doc.subject, typ, revokedAt: null }, { revokedAt: new Date() });
    res.clearCookie(COOKIE_NAMES[typ], clearCookieOptions(typ));
    throw ApiError.unauthorized('Session revoked');
  }

  doc.revokedAt = new Date();
  await doc.save();
  return doc.subject;
}

export async function endSession(req, res, typ) {
  const raw = req.cookies?.[COOKIE_NAMES[typ]];
  if (raw) await RefreshToken.updateOne({ tokenHash: sha256(raw) }, { revokedAt: new Date() });
  res.clearCookie(COOKIE_NAMES[typ], clearCookieOptions(typ));
}
