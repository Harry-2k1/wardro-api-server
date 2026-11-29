import { Router } from 'express';
import Joi from 'joi';
import mongoose from 'mongoose';
import { PAYMENT_METHODS } from '../../constants.js';
import { Order, Product } from '../../models/index.js';
import { requireUser } from '../../middlewares/auth.js';
import { objectId, validate } from '../../middlewares/validate.js';
import { writeLimiter } from '../../middlewares/rateLimit.js';
import { asyncHandler, paginated, parsePagination } from '../../utils/helpers.js';
import { ApiError } from '../../utils/ApiError.js';
import { cancelOrder, checkout, markPaid, markPaymentFailed } from '../../services/orders.js';
import { verifyPaymentSignature } from '../../services/payments.js';

const router = Router();
router.use(requireUser);

async function findOwnOrder(req) {
  const key = req.params.id;
  const filter = mongoose.isValidObjectId(key) ? { _id: key } : { orderNumber: key };
  const order = await Order.findOne({ ...filter, user: req.user.id });
  if (!order) throw ApiError.notFound('Order not found');
  return order;
}

router.post(
  '/checkout',
  writeLimiter,
  validate({
    body: Joi.object({
      addressId: objectId().required(),
      paymentMethod: Joi.string()
        .valid(...PAYMENT_METHODS)
        .required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const result = await checkout({ userId: req.user.id, ...req.body });
    res.status(201).json(result);
  }),
);

router.post(
  '/:id/verify-payment',
  validate({
    body: Joi.object({
      razorpay_order_id: Joi.string().required(),
      razorpay_payment_id: Joi.string().required(),
      razorpay_signature: Joi.string().required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const order = await findOwnOrder(req);
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
    if (order.payment.razorpayOrderId !== orderId) throw ApiError.badRequest('Payment does not match this order');
    if (!verifyPaymentSignature({ orderId, paymentId, signature })) {
      throw ApiError.badRequest('Payment verification failed', { code: 'PAYMENT_SIGNATURE_INVALID' });
    }
    res.json({ order: await markPaid(order, paymentId) });
  }),
);

router.post(
  '/:id/payment-failed',
  asyncHandler(async (req, res) => {
    const order = await findOwnOrder(req);
    res.json({ order: await markPaymentFailed(order) });
  }),
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const pg = parsePagination(req.query, { defaultLimit: 10, maxLimit: 30 });
    const filter = { user: req.user.id, status: { $ne: 'pending_payment' } };
    const [items, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).lean(),
      Order.countDocuments(filter),
    ]);
    res.json(paginated(items, total, pg));
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json({ order: await findOwnOrder(req) });
  }),
);

router.post(
  '/:id/cancel',
  validate({ body: Joi.object({ reason: Joi.string().max(300).allow('') }) }),
  asyncHandler(async (req, res) => {
    const order = await findOwnOrder(req);
    res.json({ order: await cancelOrder(order, { by: 'customer', reason: req.body.reason }) });
  }),
);

router.post(
  '/:id/return',
  validate({
    body: Joi.object({
      itemIds: Joi.array().items(objectId()).min(1).required(),
      reason: Joi.string().max(300).required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const order = await findOwnOrder(req);
    if (!['delivered', 'trial_in_progress', 'completed'].includes(order.status)) {
      throw ApiError.badRequest('Returns open once the order is delivered');
    }
    const deliveredAt = [...order.statusHistory].reverse().find((s) => s.status === 'delivered')?.at || order.updatedAt;
    const products = await Product.find({ _id: { $in: order.items.map((i) => i.product) } })
      .select('returnDays')
      .lean();
    const windowDays = Math.max(...products.map((p) => p.returnDays ?? 7), 0);
    if (Date.now() - new Date(deliveredAt).getTime() > windowDays * 86_400_000) {
      throw ApiError.badRequest('The return window for this order has closed');
    }
    for (const id of req.body.itemIds) {
      const item = order.items.id(id);
      if (!item) throw ApiError.badRequest('Unknown item');
      item.returned = true;
    }
    order.status = 'return_requested';
    order.statusHistory.push({ status: 'return_requested', note: req.body.reason, by: 'customer' });
    await order.save();
    res.json({ order });
  }),
);

export default router;
