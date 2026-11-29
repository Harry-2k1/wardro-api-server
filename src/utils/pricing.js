import { round2 } from './helpers.js';

/**
 * Totals for a configured look. `pieces` are the currently selected pieces
 * ({ price, mrp, optional }); `requiredCount` is how many non-optional slots the
 * look defines. The bundle discount only applies while the look is complete.
 */
export function computeLookTotals(pieces, { bundleDiscountPct = 0, requiredCount = pieces.length } = {}) {
  const mrpTotal = pieces.reduce((s, p) => s + p.mrp, 0);
  const subtotal = pieces.reduce((s, p) => s + p.price, 0);
  const requiredPresent = pieces.filter((p) => !p.optional).length;
  const complete = requiredPresent >= requiredCount && pieces.length > 0;
  const bundleDiscount = complete && bundleDiscountPct > 0 ? Math.round((subtotal * bundleDiscountPct) / 100) : 0;
  const total = subtotal - bundleDiscount;
  return {
    pieceCount: pieces.length,
    mrpTotal,
    subtotal,
    bundleDiscount,
    total,
    savings: Math.max(0, mrpTotal - total),
    discountPct: mrpTotal > 0 ? Math.round(((mrpTotal - total) / mrpTotal) * 100) : 0,
    complete,
  };
}

export function evaluateCoupon(coupon, { subtotal, paymentMethod, isFirstOrder, userUses = 0, now = new Date() }) {
  if (!coupon || !coupon.active) return { valid: false, reason: 'This code is not valid' };
  if (coupon.validFrom && now < coupon.validFrom) return { valid: false, reason: 'This code is not active yet' };
  if (coupon.validTo && now > coupon.validTo) return { valid: false, reason: 'This code has expired' };
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return { valid: false, reason: 'This code is fully redeemed' };
  if (coupon.perUserLimit && userUses >= coupon.perUserLimit) return { valid: false, reason: 'You have already used this code' };
  if (coupon.firstOrderOnly && !isFirstOrder) return { valid: false, reason: 'Valid on your first order only' };
  if (coupon.prepaidOnly && paymentMethod === 'cod') return { valid: false, reason: 'Valid on prepaid orders only' };
  if (subtotal < coupon.minOrder) {
    return { valid: false, reason: `Add ₹${coupon.minOrder - subtotal} more to use this code` };
  }

  let discount = coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, subtotal);
  return { valid: true, discount };
}

export function deliveryFee({ fulfilment, subtotal, tiers, freeThreshold, standardFee }) {
  if (fulfilment === 'express') return tiers?.express?.fee ?? 39;
  if (fulfilment === 'today') return tiers?.today?.fee ?? 19;
  return subtotal >= freeThreshold ? 0 : standardFee;
}

export function computeCartTotals({ lines, lookDiscount = 0, couponDiscount = 0, fee = 0 }) {
  const mrpTotal = lines.reduce((s, l) => s + l.mrp * l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const productDiscount = mrpTotal - subtotal;
  const total = Math.max(0, subtotal - lookDiscount - couponDiscount + fee);
  return {
    mrpTotal: round2(mrpTotal),
    subtotal: round2(subtotal),
    productDiscount: round2(productDiscount),
    lookDiscount: round2(lookDiscount),
    couponDiscount: round2(couponDiscount),
    deliveryFee: round2(fee),
    total: round2(total),
    savings: round2(productDiscount + lookDiscount + couponDiscount),
    itemCount: lines.reduce((s, l) => s + l.qty, 0),
  };
}
