import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/tokens.js';

export const ROLE_PERMISSIONS = {
  superadmin: ['*'],
  manager: ['catalog', 'cms', 'orders', 'customers', 'reviews', 'coupons', 'partners', 'dashboard', 'uploads'],
  editor: ['catalog', 'cms', 'dashboard', 'uploads'],
};

export function hasPermission(role, permission) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes('*') || perms.includes(permission);
}

function readBearer(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

function decode(req, typ) {
  const token = readBearer(req);
  if (!token) return null;
  try {
    return verifyAccessToken(token, typ);
  } catch {
    throw ApiError.unauthorized('Session expired', { code: 'TOKEN_EXPIRED' });
  }
}

export function requireUser(req, _res, next) {
  const payload = decode(req, 'user');
  if (!payload) return next(ApiError.unauthorized());
  req.user = { id: payload.sub };
  next();
}

export function optionalUser(req, _res, next) {
  try {
    const payload = decode(req, 'user');
    if (payload) req.user = { id: payload.sub };
  } catch {
    // An expired token on a public endpoint should behave like a guest request.
  }
  next();
}

export function requireAdmin(req, _res, next) {
  const payload = decode(req, 'admin');
  if (!payload) return next(ApiError.unauthorized());
  req.admin = { id: payload.sub, role: payload.role };
  next();
}

export const can = (permission) => (req, _res, next) => {
  if (!req.admin) return next(ApiError.unauthorized());
  if (!hasPermission(req.admin.role, permission)) return next(ApiError.forbidden());
  next();
};
