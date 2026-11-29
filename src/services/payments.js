import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';
import { safeEqual } from '../utils/helpers.js';

const client = env.razorpayEnabled
  ? new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET })
  : null;

// Without Razorpay keys (local development only) payments are simulated end to end.
export const paymentsMocked = !client;

export async function createRazorpayOrder({ amount, receipt, notes }) {
  const paise = Math.round(amount * 100);
  if (!client) return { id: `mock_order_${crypto.randomBytes(8).toString('hex')}`, amount: paise, currency: 'INR' };
  try {
    return await client.orders.create({ amount: paise, currency: 'INR', receipt, notes, payment_capture: 1 });
  } catch (err) {
    logger.error({ err }, 'Razorpay order creation failed');
    throw new ApiError(502, 'Payment gateway is unavailable. Please try again.');
  }
}

export function verifyPaymentSignature({ orderId, paymentId, signature }) {
  if (!client) return !env.isProd && signature === 'mock';
  const expected = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
  return safeEqual(expected, signature);
}

export function verifyWebhookSignature(rawBody, signature) {
  if (!env.RAZORPAY_WEBHOOK_SECRET || !signature) return false;
  const expected = crypto.createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest('hex');
  return safeEqual(expected, signature);
}

export async function refundPayment(paymentId, amount) {
  if (!client) return { id: `mock_refund_${crypto.randomBytes(6).toString('hex')}` };
  try {
    return await client.payments.refund(paymentId, { amount: Math.round(amount * 100), speed: 'normal' });
  } catch (err) {
    logger.error({ err, paymentId }, 'Razorpay refund failed');
    throw new ApiError(502, 'Refund could not be initiated. Please retry.');
  }
}
