import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { Otp } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { safeEqual, sha256 } from '../utils/helpers.js';

const MAX_ATTEMPTS = 5;

const providers = {
  async console(phone, code) {
    logger.info({ phone }, `[dev OTP] ${code}`);
  },

  async msg91(phone, code) {
    const url = new URL('https://control.msg91.com/api/v5/otp');
    url.searchParams.set('template_id', env.MSG91_TEMPLATE_ID);
    url.searchParams.set('mobile', `91${phone}`);
    url.searchParams.set('otp', code);
    url.searchParams.set('otp_expiry', String(Math.ceil(env.OTP_TTL_SECONDS / 60)));

    const res = await fetch(url, {
      method: 'POST',
      headers: { authkey: env.MSG91_AUTH_KEY, 'content-type': 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.type === 'error') {
      logger.error({ status: res.status, body }, 'MSG91 OTP send failed');
      throw new ApiError(502, 'Could not send OTP right now. Please try again.');
    }
  },
};

const hashCode = (phone, code) => sha256(`${phone}:${code}:${env.JWT_REFRESH_SECRET}`);

export async function sendOtp(phone) {
  const recent = await Otp.findOne({ phone }).sort({ createdAt: -1 });
  if (recent && Date.now() - recent.createdAt.getTime() < 30_000) {
    throw ApiError.tooMany('Please wait 30 seconds before requesting another OTP');
  }

  const code = String(crypto.randomInt(100000, 999999));
  await Otp.deleteMany({ phone });
  await Otp.create({
    phone,
    codeHash: hashCode(phone, code),
    expiresAt: new Date(Date.now() + env.OTP_TTL_SECONDS * 1000),
  });

  await providers[env.OTP_PROVIDER](phone, code);
  return { expiresIn: env.OTP_TTL_SECONDS, devCode: env.OTP_PROVIDER === 'console' && !env.isProd ? code : undefined };
}

export async function verifyOtp(phone, code) {
  const otp = await Otp.findOne({ phone }).sort({ createdAt: -1 });
  if (!otp || otp.expiresAt < new Date()) throw ApiError.badRequest('OTP expired. Please request a new one.');
  if (otp.attempts >= MAX_ATTEMPTS) {
    await otp.deleteOne();
    throw ApiError.tooMany('Too many incorrect attempts. Please request a new OTP.');
  }
  if (!safeEqual(otp.codeHash, hashCode(phone, code))) {
    otp.attempts += 1;
    await otp.save();
    throw ApiError.badRequest('Incorrect OTP', { code: 'OTP_INVALID' });
  }
  await otp.deleteOne();
}
