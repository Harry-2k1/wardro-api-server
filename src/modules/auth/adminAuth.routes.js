import { Router } from 'express';
import Joi from 'joi';
import bcrypt from 'bcryptjs';
import { Admin, RefreshToken } from '../../models/index.js';
import { validate } from '../../middlewares/validate.js';
import { requireAdmin, ROLE_PERMISSIONS } from '../../middlewares/auth.js';
import { adminLoginLimiter } from '../../middlewares/rateLimit.js';
import { asyncHandler, sha256 } from '../../utils/helpers.js';
import { COOKIE_NAMES } from '../../utils/tokens.js';
import { ApiError } from '../../utils/ApiError.js';
import { endSession, issueSession, rotateSession } from '../../services/session.js';

const router = Router();
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

const serialize = (admin) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
  role: admin.role,
  permissions: ROLE_PERMISSIONS[admin.role],
});

router.post(
  '/login',
  adminLoginLimiter,
  validate({
    body: Joi.object({ email: Joi.string().email().required(), password: Joi.string().min(8).max(128).required() }),
  }),
  asyncHandler(async (req, res) => {
    const admin = await Admin.findOne({ email: req.body.email }).select('+passwordHash +failedLogins +lockUntil');
    const invalid = ApiError.unauthorized('Invalid email or password', { code: 'INVALID_CREDENTIALS' });
    if (!admin || !admin.active) throw invalid;
    if (admin.lockUntil && admin.lockUntil > new Date()) {
      throw ApiError.tooMany(`Account locked. Try again after ${LOCK_MINUTES} minutes.`);
    }

    const ok = await bcrypt.compare(req.body.password, admin.passwordHash);
    if (!ok) {
      admin.failedLogins = (admin.failedLogins || 0) + 1;
      if (admin.failedLogins >= MAX_FAILED) {
        admin.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60_000);
        admin.failedLogins = 0;
      }
      await admin.save();
      throw invalid;
    }

    admin.failedLogins = 0;
    admin.lockUntil = undefined;
    admin.lastLoginAt = new Date();
    await admin.save();

    const accessToken = await issueSession(req, res, { subject: admin._id, typ: 'admin', role: admin.role });
    res.json({ accessToken, admin: serialize(admin) });
  }),
);

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const subject = await rotateSession(req, res, 'admin');
    const admin = await Admin.findById(subject);
    if (!admin || !admin.active) throw ApiError.unauthorized('Session expired');
    const accessToken = await issueSession(req, res, { subject: admin._id, typ: 'admin', role: admin.role });
    res.json({ accessToken, admin: serialize(admin) });
  }),
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await endSession(req, res, 'admin');
    res.json({ ok: true });
  }),
);

router.get(
  '/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.admin.id);
    if (!admin || !admin.active) throw ApiError.unauthorized();
    res.json({ admin: serialize(admin) });
  }),
);

router.post(
  '/change-password',
  requireAdmin,
  validate({
    body: Joi.object({
      currentPassword: Joi.string().required(),
      newPassword: Joi.string().min(10).max(128).required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.admin.id).select('+passwordHash');
    if (!(await bcrypt.compare(req.body.currentPassword, admin.passwordHash))) {
      throw ApiError.badRequest('Current password is incorrect');
    }
    admin.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
    await admin.save();
    const current = req.cookies?.[COOKIE_NAMES.admin];
    await RefreshToken.updateMany(
      { subject: admin._id, typ: 'admin', revokedAt: null, ...(current ? { tokenHash: { $ne: sha256(current) } } : {}) },
      { revokedAt: new Date() },
    );
    res.json({ ok: true });
  }),
);

export default router;
