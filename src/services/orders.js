import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { ORDER_TRANSITIONS } from '../constants.js';
import { Cart, Coupon, Order, Product, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { generateOrderNumber } from '../utils/helpers.js';
import { buildCartView } from './cart.js';
import { createRazorpayOrder, paymentsMocked, refundPayment } from './payments.js';

async function refreshDenormalised(productIds) {
  const products = await Product.find({ _id: { $in: productIds } });
  await Promise.all(products.map((p) => p.save({ validateModifiedOnly: true })));
}

/** Atomically decrements stock per variant; rolls back everything if any line fails. */
async function reserveStock(lines) {
  const done = [];
  for (const line of lines) {
    const res = await Product.updateOne(
      { _id: line.product, variants: { $elemMatch: { _id: line.variantId, stock: { $gte: line.qty } } } },
      { $inc: { 'variants.$.stock': -line.qty, totalStock: -line.qty, popularity: line.qty } },
    );
    if (res.modifiedCount !== 1) {
      await releaseLines(done);
      throw ApiError.conflict(`${line.title} (${line.size}) just sold out. Please update your bag.`, {
        code: 'OUT_OF_STOCK',
      });
    }
    done.push(line);
  }
  await refreshDenormalised(lines.map((l) => l.product));
}

async function releaseLines(lines) {
  for (const line of lines) {
    await Product.updateOne(
      { _id: line.product, 'variants._id': line.variantId },
      { $inc: { 'variants.$.stock': line.qty, totalStock: line.qty, popularity: -line.qty } },
    );
  }
  if (lines.length) await refreshDenormalised(lines.map((l) => l.product));
}

export async function releaseStock(order) {
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, stockReleased: false },
    { stockReleased: true },
    { returnDocument: 'after' },
  );
  if (!claimed) return;
  await releaseLines(order.items.filter((i) => !i.returned));
}

function pushStatus(order, status, note, by = 'system') {
  order.status = status;
  order.statusHistory.push({ status, note, by, at: new Date() });
}

export async function checkout({ userId, addressId, paymentMethod }) {
  const [user, cart] = await Promise.all([User.findById(userId), Cart.findOne({ user: userId })]);
  if (!user) throw ApiError.unauthorized();
  if (!cart || !cart.items.length) throw ApiError.badRequest('Your bag is empty');

  const address = user.addresses.id(addressId);
  if (!address) throw ApiError.badRequest('Please choose a delivery address');
  if (cart.pincode !== address.pincode || cart.city !== address.city) {
    cart.pincode = address.pincode;
    cart.city = address.city;
    await cart.save();
  }

  const view = await buildCartView(cart, { userId, paymentMethod });
  if (!view.canCheckout) throw ApiError.conflict('Some items in your bag need attention', { code: 'CART_INVALID' });
  if (view.coupon && !view.coupon.valid) throw ApiError.badRequest(view.coupon.reason, { code: 'COUPON_INVALID' });
  if (view.mode === 'buyTry' && paymentMethod === 'cod' && view.pricing.total > 5000) {
    throw ApiError.badRequest('Buy & Try orders above ₹5,000 need prepaid payment');
  }

  const groupTitle = new Map(view.groups.map((g) => [g.id, g.look.title]));
  const lines = view.items.map((i) => ({
    product: i.product._id,
    variantId: i.variant._id,
    sku: i.variant.sku,
    title: i.product.title,
    brandName: i.product.brand?.name,
    image: i.product.image,
    color: i.variant.color,
    size: i.variant.size,
    qty: i.qty,
    price: i.price,
    mrp: i.mrp,
    look: i.look || undefined,
    lookTitle: i.lookGroupId ? groupTitle.get(i.lookGroupId) : undefined,
    lookGroupId: i.lookGroupId || undefined,
  }));

  await reserveStock(lines);

  const isCod = paymentMethod === 'cod';
  const order = new Order({
    orderNumber: generateOrderNumber(),
    user: userId,
    items: lines,
    address: address.toObject(),
    fulfilment: view.fulfilment,
    mode: view.mode,
    pricing: view.pricing,
    coupon: view.coupon?.valid ? { code: view.coupon.code, discount: view.coupon.discount } : undefined,
    payment: { method: paymentMethod, status: isCod ? 'cod_pending' : 'pending' },
    expiresAt: isCod ? undefined : new Date(Date.now() + env.PENDING_ORDER_TTL_MINUTES * 60_000),
  });
  pushStatus(order, isCod ? 'confirmed' : 'pending_payment', isCod ? 'Cash on delivery order placed' : 'Awaiting payment');

  try {
    if (!isCod) {
      const rp = await createRazorpayOrder({
        amount: order.pricing.total,
        receipt: order.orderNumber,
        notes: { orderNumber: order.orderNumber, userId: String(userId) },
      });
      order.payment.razorpayOrderId = rp.id;
    }
    await order.save();
  } catch (err) {
    await releaseLines(lines);
    throw err;
  }

  if (isCod) await onOrderConfirmed(order);

  return {
    order,
    payment: isCod
      ? null
      : {
          keyId: paymentsMocked ? 'mock' : env.RAZORPAY_KEY_ID,
          razorpayOrderId: order.payment.razorpayOrderId,
          amount: Math.round(order.pricing.total * 100),
          currency: 'INR',
          prefill: { name: user.name || address.name, contact: user.phone, email: user.email || undefined },
        },
  };
}

async function onOrderConfirmed(order) {
  await Promise.all([
    Cart.updateOne({ user: order.user }, { $set: { items: [], couponCode: null, mode: 'buy' } }),
    User.updateOne({ _id: order.user }, { $inc: { ordersCount: 1 } }),
    order.coupon?.code ? Coupon.updateOne({ code: order.coupon.code }, { $inc: { usedCount: 1 } }) : null,
  ]);
}

/** Idempotent: safe to call from both the client callback and the webhook. */
export async function markPaid(order, paymentId) {
  const updated = await Order.findOneAndUpdate(
    {
      _id: order._id,
      status: { $in: ['pending_payment', 'payment_failed'] },
      'payment.status': { $in: ['pending', 'failed'] },
    },
    {
      $set: {
        'payment.status': 'paid',
        'payment.razorpayPaymentId': paymentId,
        'payment.paidAt': new Date(),
        status: 'confirmed',
        expiresAt: null,
      },
      $push: { statusHistory: { status: 'confirmed', note: 'Payment received', by: 'system', at: new Date() } },
    },
    { returnDocument: 'after' },
  );
  if (!updated) {
    const current = await Order.findById(order._id);
    // Money captured for an order the customer already cancelled must go back.
    if (current?.status === 'cancelled' && current.payment.status !== 'refunded' && paymentId) {
      const refund = await refundPayment(paymentId, current.pricing.total);
      current.payment.razorpayPaymentId = paymentId;
      current.payment.refundId = refund.id;
      current.payment.status = 'refunded';
      pushStatus(current, 'refunded', 'Payment received after cancellation was refunded');
      await current.save();
    }
    return current;
  }

  // Payment arrived after the reservation lapsed: take stock back if still available, else refund.
  if (updated.stockReleased) {
    try {
      await reserveStock(updated.items);
      updated.stockReleased = false;
      await updated.save();
    } catch {
      logger.warn({ order: updated.orderNumber }, 'Late payment with no stock, refunding');
      await cancelOrder(updated, { by: 'system', reason: 'Items sold out before payment completed' });
      return Order.findById(order._id);
    }
  }
  await onOrderConfirmed(updated);
  return updated;
}

export async function markPaymentFailed(order) {
  if (order.payment.status !== 'pending') return order;
  order.payment.status = 'failed';
  await order.save();
  return order;
}

export async function cancelOrder(order, { by = 'customer', reason = '' } = {}) {
  const cancellable = ['pending_payment', 'payment_failed', 'confirmed', 'packed'];
  if (!cancellable.includes(order.status)) throw ApiError.badRequest('This order can no longer be cancelled');
  pushStatus(order, 'cancelled', reason || 'Order cancelled', by);
  order.expiresAt = undefined;
  await order.save();
  await releaseStock(order);

  if (order.payment.status === 'paid' && order.payment.razorpayPaymentId) {
    const refund = await refundPayment(order.payment.razorpayPaymentId, order.pricing.total);
    order.payment.refundId = refund.id;
    order.payment.status = 'refunded';
    pushStatus(order, 'refunded', `Refund initiated (${refund.id})`, 'system');
    await order.save();
  }
  return order;
}

export async function transitionOrder(order, status, { note, by }) {
  const allowed = ORDER_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    throw ApiError.badRequest(`Cannot move an order from ${order.status} to ${status}`);
  }
  if (status === 'cancelled') return cancelOrder(order, { by, reason: note });
  if (status === 'delivered' && order.payment.method === 'cod') {
    order.payment.status = 'paid';
    order.payment.paidAt = new Date();
  }
  if (status === 'returned') await releaseStock(order);
  if (status === 'refunded' && order.payment.razorpayPaymentId && order.payment.status === 'paid') {
    const refund = await refundPayment(order.payment.razorpayPaymentId, order.pricing.total);
    order.payment.refundId = refund.id;
    order.payment.status = 'refunded';
  }
  pushStatus(order, status, note, by);
  await order.save();
  return order;
}

export async function releaseExpiredOrders() {
  const expired = await Order.find({
    status: 'pending_payment',
    'payment.status': { $in: ['pending', 'failed'] },
    expiresAt: { $lte: new Date() },
  }).limit(200);
  for (const order of expired) {
    pushStatus(order, 'payment_failed', 'Payment window expired');
    order.expiresAt = undefined;
    await order.save();
    await releaseStock(order);
  }
  return expired.length;
}
