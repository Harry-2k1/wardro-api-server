import { computeCartTotals, computeLookTotals, deliveryFee, evaluateCoupon } from '../src/utils/pricing.js';

describe('computeLookTotals', () => {
  const pieces = [
    { price: 899, mrp: 1499 },
    { price: 1099, mrp: 1799 },
    { price: 1249, mrp: 1999, optional: true },
  ];

  test('applies the bundle discount only when every required piece is present', () => {
    const full = computeLookTotals(pieces, { bundleDiscountPct: 10, requiredCount: 2 });
    expect(full).toMatchObject({ subtotal: 3247, mrpTotal: 5297, bundleDiscount: 325, total: 2922, complete: true, pieceCount: 3 });
    expect(full.savings).toBe(5297 - 2922);
    expect(full.discountPct).toBe(Math.round(((5297 - 2922) / 5297) * 100));

    const missingRequired = computeLookTotals([pieces[0], pieces[2]], { bundleDiscountPct: 10, requiredCount: 2 });
    expect(missingRequired).toMatchObject({ complete: false, bundleDiscount: 0, total: 2148 });
  });

  test('dropping an optional piece keeps the look complete', () => {
    const totals = computeLookTotals(pieces.slice(0, 2), { bundleDiscountPct: 10, requiredCount: 2 });
    expect(totals).toMatchObject({ complete: true, bundleDiscount: 200, total: 1798 });
  });

  test('empty selection is never complete', () => {
    expect(computeLookTotals([], { bundleDiscountPct: 10, requiredCount: 0 })).toMatchObject({ complete: false, total: 0, discountPct: 0 });
  });
});

describe('evaluateCoupon', () => {
  const base = { active: true, type: 'percent', value: 15, maxDiscount: 400, minOrder: 499, usedCount: 0 };

  test('percent coupon is capped at maxDiscount', () => {
    expect(evaluateCoupon(base, { subtotal: 1000 })).toEqual({ valid: true, discount: 150 });
    expect(evaluateCoupon(base, { subtotal: 5000 })).toEqual({ valid: true, discount: 400 });
  });

  test('flat coupon never exceeds the subtotal', () => {
    expect(evaluateCoupon({ active: true, type: 'flat', value: 300, minOrder: 0 }, { subtotal: 250 })).toEqual({ valid: true, discount: 250 });
  });

  test.each([
    ['inactive', { active: false }, {}, 'not valid'],
    ['below minimum', {}, { subtotal: 300 }, 'Add ₹199 more'],
    ['expired', { validTo: new Date('2020-01-01') }, {}, 'expired'],
    ['not started', { validFrom: new Date('2999-01-01') }, {}, 'not active yet'],
    ['fully redeemed', { usageLimit: 5, usedCount: 5 }, {}, 'fully redeemed'],
    ['per-user limit', { perUserLimit: 1 }, { userUses: 1 }, 'already used'],
    ['first order only', { firstOrderOnly: true }, { isFirstOrder: false }, 'first order'],
    ['prepaid only on COD', { prepaidOnly: true }, { paymentMethod: 'cod' }, 'prepaid'],
  ])('rejects when %s', (_label, couponPatch, ctx, reason) => {
    const res = evaluateCoupon({ ...base, ...couponPatch }, { subtotal: 1000, paymentMethod: 'razorpay', isFirstOrder: true, ...ctx });
    expect(res.valid).toBe(false);
    expect(res.reason).toContain(reason);
  });
});

describe('deliveryFee', () => {
  const tiers = { express: { fee: 49 }, today: { fee: 29 } };

  test('express and today use the zone fee', () => {
    expect(deliveryFee({ fulfilment: 'express', subtotal: 5000, tiers, freeThreshold: 999, standardFee: 49 })).toBe(49);
    expect(deliveryFee({ fulfilment: 'today', subtotal: 5000, tiers, freeThreshold: 999, standardFee: 49 })).toBe(29);
  });

  test('standard delivery is free above the threshold', () => {
    expect(deliveryFee({ fulfilment: 'standard', subtotal: 999, tiers, freeThreshold: 999, standardFee: 49 })).toBe(0);
    expect(deliveryFee({ fulfilment: 'standard', subtotal: 998, tiers, freeThreshold: 999, standardFee: 49 })).toBe(49);
  });
});

describe('computeCartTotals', () => {
  test('combines product, look and coupon discounts with the delivery fee', () => {
    const totals = computeCartTotals({
      lines: [
        { price: 899, mrp: 1499, qty: 2 },
        { price: 1249, mrp: 1999, qty: 1 },
      ],
      lookDiscount: 150,
      couponDiscount: 200,
      fee: 49,
    });
    expect(totals).toEqual({
      mrpTotal: 4997,
      subtotal: 3047,
      productDiscount: 1950,
      lookDiscount: 150,
      couponDiscount: 200,
      deliveryFee: 49,
      total: 2746,
      savings: 2300,
      itemCount: 3,
    });
  });

  test('total never goes negative', () => {
    expect(computeCartTotals({ lines: [{ price: 100, mrp: 100, qty: 1 }], couponDiscount: 500 }).total).toBe(0);
  });
});
