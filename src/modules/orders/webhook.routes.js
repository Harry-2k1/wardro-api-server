import { Router } from 'express';
import { logger } from '../../config/logger.js';
import { Order, ProcessedWebhook } from '../../models/index.js';
import { asyncHandler } from '../../utils/helpers.js';
import { markPaid, markPaymentFailed } from '../../services/orders.js';
import { verifyWebhookSignature } from '../../services/payments.js';

const router = Router();

router.post(
  '/razorpay',
  asyncHandler(async (req, res) => {
    const raw = req.body instanceof Buffer ? req.body : Buffer.from('');
    if (!verifyWebhookSignature(raw, req.get('x-razorpay-signature'))) {
      return res.status(400).json({ error: { code: 'BAD_SIGNATURE', message: 'Invalid signature' } });
    }

    const payload = JSON.parse(raw.toString('utf8'));
    const eventId = req.get('x-razorpay-event-id') || `${payload.event}:${payload.created_at}`;
    try {
      await ProcessedWebhook.create({ eventId, event: payload.event });
    } catch (err) {
      if (err?.code === 11000) return res.json({ ok: true, duplicate: true });
      throw err;
    }

    const payment = payload.payload?.payment?.entity;
    const rzpOrderId = payment?.order_id || payload.payload?.order?.entity?.id;
    const order = rzpOrderId ? await Order.findOne({ 'payment.razorpayOrderId': rzpOrderId }) : null;

    if (!order) {
      logger.warn({ event: payload.event, rzpOrderId }, 'Webhook for unknown order');
      return res.json({ ok: true });
    }

    switch (payload.event) {
      case 'payment.captured':
      case 'order.paid':
        await markPaid(order, payment?.id);
        break;
      case 'payment.failed':
        await markPaymentFailed(order);
        break;
      case 'refund.processed':
        order.payment.status = 'refunded';
        await order.save();
        break;
      default:
        break;
    }
    res.json({ ok: true });
  }),
);

export default router;
