import { Router } from 'express';
import Joi from 'joi';
import { User } from '../../models/index.js';
import { validate } from '../../middlewares/validate.js';
import { requireUser } from '../../middlewares/auth.js';
import { otpSendLimiter, otpVerifyLimiter } from '../../middlewares/rateLimit.js';
import { asyncHandler } from '../../utils/helpers.js';
import { ApiError } from '../../utils/ApiError.js';
import { sendOtp, verifyOtp } from '../../services/otp.js';
import { endSession, issueSession, rotateSession } from '../../services/session.js';
import { mergeGuestCart } from '../../services/cart.js';

const router = Router();
const phone = Joi.string().pattern(/^[6-9]\d{9}$/).required().messages({
  'string.pattern.base': 'Enter a valid 10-digit Indian mobile number',
});

router.post(
  '/otp/send',
  otpSendLimiter,
  validate({ body: Joi.object({ phone }) }),
  asyncHandler(async (req, res) => {
    const result = await sendOtp(req.body.phone);
    res.json({ sent: true, ...result });
  }),
);

router.post(
  '/otp/verify',
  otpVerifyLimiter,
  validate({
    body: Joi.object({
      phone,
      code: Joi.string().length(6).pattern(/^\d+$/).required(),
      guestCartId: Joi.string().max(64).allow('', null),
    }),
  }),
  asyncHandler(async (req, res) => {
    const { phone: mobile, code, guestCartId } = req.body;
    await verifyOtp(mobile, code);

    let user = await User.findOne({ phone: mobile });
    const isNewUser = !user;
    if (!user) user = await User.create({ phone: mobile });
    if (user.status === 'blocked') throw ApiError.forbidden('This account has been suspended. Contact support.');

    user.lastLoginAt = new Date();
    await user.save();
    if (guestCartId) await mergeGuestCart(guestCartId, user._id);

    const accessToken = await issueSession(req, res, { subject: user._id, typ: 'user' });
    res.json({ accessToken, user, isNewUser });
  }),
);

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const subject = await rotateSession(req, res, 'user');
    const user = await User.findById(subject);
    if (!user || user.status === 'blocked') throw ApiError.unauthorized('Session expired');
    const accessToken = await issueSession(req, res, { subject: user._id, typ: 'user' });
    res.json({ accessToken, user });
  }),
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await endSession(req, res, 'user');
    res.json({ ok: true });
  }),
);

router.get(
  '/me',
  requireUser,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) throw ApiError.unauthorized();
    res.json({ user });
  }),
);

export default router;
