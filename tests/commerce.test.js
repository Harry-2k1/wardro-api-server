import request from 'supertest';
import { Order } from '../src/models/index.js';
import { releaseExpiredOrders } from '../src/services/orders.js';
import { API, auth, bootstrap, defaultSelection, loginAdmin, loginCustomer, teardown, variantStock } from './helpers.js';

const LOOK = 'dinner-in-wine';
let app;
let adminToken;

beforeAll(async () => {
  app = await bootstrap();
  ({ token: adminToken } = await loginAdmin(app));
});
afterAll(teardown);

async function customerWithAddress(phone) {
  const { token } = await loginCustomer(app, phone);
  const { body } = await request(app)
    .post(`${API}/me/addresses`)
    .set(auth(token))
    .send({ name: 'Test Shopper', phone, line1: '12 Main Road', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017' })
    .expect(201);
  return { token, addressId: body.created._id };
}

async function addLookToCart(token) {
  const { selection } = await defaultSelection(app, LOOK);
  await request(app).post(`${API}/cart/looks`).set(auth(token)).send({ lookSlug: LOOK, selection }).expect(201);
  return selection;
}

describe('look pricing', () => {
  test('server prices the default selection consistently with the look page', async () => {
    const { totals, selection } = await defaultSelection(app, LOOK);
    const { body } = await request(app).post(`${API}/looks/${LOOK}/price`).send({ selection }).expect(200);
    expect(body.totals.total).toBe(totals.total);
    expect(body.totals.complete).toBe(true);
  });

  test('bundle discount applies only while the look is complete', async () => {
    const { look } = await defaultSelection(app, LOOK);
    await request(app).patch(`${API}/admin/looks/${look._id}`).set(auth(adminToken)).send({ bundleDiscountPct: 10 }).expect(200);

    const { selection } = await defaultSelection(app, LOOK);
    const full = await request(app).post(`${API}/looks/${LOOK}/price`).send({ selection }).expect(200);
    expect(full.body.totals.bundleDiscount).toBe(Math.round(full.body.totals.subtotal * 0.1));

    const required = look.pieces.find((p) => !p.optional);
    const partial = selection.filter((s) => s.pieceId !== required._id);
    const res = await request(app).post(`${API}/looks/${LOOK}/price`).send({ selection: partial }).expect(200);
    expect(res.body.totals).toMatchObject({ complete: false, bundleDiscount: 0 });

    await request(app).patch(`${API}/admin/looks/${look._id}`).set(auth(adminToken)).send({ bundleDiscountPct: 0 }).expect(200);
  });

  test('rejects a product that is not an option for that piece', async () => {
    const { selection } = await defaultSelection(app, LOOK);
    const tampered = [{ ...selection[0], productId: selection[1].productId, variantId: selection[1].variantId }, ...selection.slice(1)];
    const res = await request(app).post(`${API}/looks/${LOOK}/price`).send({ selection: tampered }).expect(400);
    expect(res.body.error.message).toMatch(/cannot be used/i);
  });
});

describe('cart', () => {
  const guestId = `guest-test-${Date.now()}`;

  test('guest can add a complete look and it stays grouped', async () => {
    const { selection } = await defaultSelection(app, LOOK);
    const { body } = await request(app).post(`${API}/cart/looks`).set('x-cart-id', guestId).send({ lookSlug: LOOK, selection }).expect(201);
    expect(body.items).toHaveLength(selection.length);
    expect(body.groups).toHaveLength(1);
    expect(body.pricing.total).toBeGreaterThan(0);
  });

  test('rejects malformed guest cart ids', async () => {
    await request(app).get(`${API}/cart`).set('x-cart-id', 'bad id!').expect(400);
  });

  test('coupons are validated with a reason', async () => {
    const bad = await request(app).patch(`${API}/cart`).set('x-cart-id', guestId).send({ couponCode: 'NOPE123' }).expect(200);
    expect(bad.body.coupon).toMatchObject({ valid: false });
    const good = await request(app).patch(`${API}/cart`).set('x-cart-id', guestId).send({ couponCode: 'WARDRO15' }).expect(200);
    expect(good.body.coupon).toMatchObject({ valid: true });
    expect(good.body.pricing.couponDiscount).toBeGreaterThan(0);
  });

  test('guest cart merges into the account on login', async () => {
    const { token } = await loginCustomer(app, '9811111111', { guestCartId: guestId });
    const { body } = await request(app).get(`${API}/cart`).set(auth(token)).expect(200);
    expect(body.items.length).toBeGreaterThanOrEqual(3);
    const guestAfter = await request(app).get(`${API}/cart`).set('x-cart-id', guestId).expect(200);
    expect(guestAfter.body.items).toHaveLength(0);
  });
});

describe('checkout, payment and cancellation', () => {
  test('prepaid order reserves stock, confirms on verified payment and refunds on cancel', async () => {
    const { token, addressId } = await customerWithAddress('9822222222');
    const selection = await addLookToCart(token);
    const first = selection[0];
    const before = await variantStock(app, adminToken, first.productId, first.variantId);

    const co = await request(app).post(`${API}/orders/checkout`).set(auth(token)).send({ addressId, paymentMethod: 'razorpay' }).expect(201);
    const { order, payment } = co.body;
    expect(order.status).toBe('pending_payment');
    expect(payment.keyId).toBe('mock');
    expect(await variantStock(app, adminToken, first.productId, first.variantId)).toBe(before - 1);

    await request(app)
      .post(`${API}/orders/${order._id}/verify-payment`)
      .set(auth(token))
      .send({ razorpay_order_id: payment.razorpayOrderId, razorpay_payment_id: 'pay_test_1', razorpay_signature: 'forged' })
      .expect(400);

    const paid = await request(app)
      .post(`${API}/orders/${order._id}/verify-payment`)
      .set(auth(token))
      .send({ razorpay_order_id: payment.razorpayOrderId, razorpay_payment_id: 'pay_test_1', razorpay_signature: 'mock' })
      .expect(200);
    expect(paid.body.order).toMatchObject({ status: 'confirmed', payment: { status: 'paid' } });

    const cart = await request(app).get(`${API}/cart`).set(auth(token)).expect(200);
    expect(cart.body.items).toHaveLength(0);

    const cancelled = await request(app).post(`${API}/orders/${order._id}/cancel`).set(auth(token)).send({ reason: 'Changed my mind' }).expect(200);
    expect(cancelled.body.order.status).toBe('refunded');
    expect(cancelled.body.order.payment.status).toBe('refunded');
    expect(cancelled.body.order.statusHistory.map((h) => h.status)).toEqual(expect.arrayContaining(['cancelled', 'refunded']));
    expect(await variantStock(app, adminToken, first.productId, first.variantId)).toBe(before);

    await request(app).post(`${API}/orders/${order._id}/cancel`).set(auth(token)).send({}).expect(400);
  });

  test('COD order confirms immediately and follows the admin transition rules', async () => {
    const { token, addressId } = await customerWithAddress('9833333333');
    await addLookToCart(token);
    const co = await request(app).post(`${API}/orders/checkout`).set(auth(token)).send({ addressId, paymentMethod: 'cod' }).expect(201);
    const id = co.body.order._id;
    expect(co.body.order).toMatchObject({ status: 'confirmed', payment: { status: 'cod_pending' } });

    const invalid = await request(app).patch(`${API}/admin/orders/${id}/status`).set(auth(adminToken)).send({ status: 'delivered' }).expect(400);
    expect(invalid.body.error.message).toMatch(/cannot move/i);

    for (const status of ['packed', 'shipped']) {
      await request(app).patch(`${API}/admin/orders/${id}/status`).set(auth(adminToken)).send({ status, note: 'test' }).expect(200);
    }
    await request(app).post(`${API}/orders/${id}/cancel`).set(auth(token)).send({}).expect(400);

    const delivered = await request(app).patch(`${API}/admin/orders/${id}/status`).set(auth(adminToken)).send({ status: 'delivered' }).expect(200);
    expect(delivered.body.item.payment.status).toBe('paid');
  });

  test('COD with a prepaid-only coupon is rejected at checkout', async () => {
    const { token, addressId } = await customerWithAddress('9844444444');
    await addLookToCart(token);
    await request(app).patch(`${API}/cart`).set(auth(token)).send({ couponCode: 'WARDRO15' }).expect(200);
    const res = await request(app).post(`${API}/orders/checkout`).set(auth(token)).send({ addressId, paymentMethod: 'cod' }).expect(400);
    expect(res.body.error.message).toMatch(/prepaid/i);
  });

  test('unpaid orders past their window release stock', async () => {
    const { token, addressId } = await customerWithAddress('9855555555');
    const selection = await addLookToCart(token);
    const first = selection[0];
    const before = await variantStock(app, adminToken, first.productId, first.variantId);
    const co = await request(app).post(`${API}/orders/checkout`).set(auth(token)).send({ addressId, paymentMethod: 'razorpay' }).expect(201);

    await Order.updateOne({ _id: co.body.order._id }, { expiresAt: new Date(Date.now() - 1000) });
    expect(await releaseExpiredOrders()).toBeGreaterThanOrEqual(1);

    const order = await Order.findById(co.body.order._id).lean();
    expect(order.status).toBe('payment_failed');
    expect(order.stockReleased).toBe(true);
    expect(await variantStock(app, adminToken, first.productId, first.variantId)).toBe(before);
  });

  test('customers cannot see or cancel other customers orders', async () => {
    const owner = await customerWithAddress('9866666666');
    await addLookToCart(owner.token);
    const co = await request(app).post(`${API}/orders/checkout`).set(auth(owner.token)).send({ addressId: owner.addressId, paymentMethod: 'cod' }).expect(201);
    const other = await loginCustomer(app, '9877777777');
    await request(app).get(`${API}/orders/${co.body.order._id}`).set(auth(other.token)).expect(404);
    await request(app).post(`${API}/orders/${co.body.order._id}/cancel`).set(auth(other.token)).send({}).expect(404);
  });
});
