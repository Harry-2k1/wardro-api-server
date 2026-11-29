import request from 'supertest';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { seed } from '../scripts/seed.js';

export const API = '/api/v1';
export const ADMIN = { email: 'admin@wardro.in', password: 'Wardro@12345' };

export async function bootstrap() {
  await connectDb();
  await seed({ reset: true });
  return createApp();
}

export const teardown = () => disconnectDb();

export async function loginCustomer(app, phone, { guestCartId } = {}) {
  const sent = await request(app).post(`${API}/auth/otp/send`).send({ phone }).expect(200);
  const res = await request(app)
    .post(`${API}/auth/otp/verify`)
    .send({ phone, code: sent.body.devCode, ...(guestCartId ? { guestCartId } : {}) })
    .expect(200);
  return { token: res.body.accessToken, user: res.body.user, cookie: res.headers['set-cookie'] };
}

export async function loginAdmin(app, creds = ADMIN) {
  const res = await request(app).post(`${API}/admin/auth/login`).send(creds).expect(200);
  return { token: res.body.accessToken, admin: res.body.admin };
}

export const auth = (token) => ({ Authorization: `Bearer ${token}` });

/** Default selection for a look: every piece with its default (in-stock) variant. */
export async function defaultSelection(app, slug) {
  const { body } = await request(app).get(`${API}/looks/${slug}`).expect(200);
  const selection = body.look.pieces.map((p) => ({ pieceId: p._id, productId: p.product._id, variantId: p.defaultVariant }));
  return { look: body.look, totals: body.totals, selection };
}

export async function variantStock(app, token, productId, variantId) {
  const { body } = await request(app).get(`${API}/admin/products/${productId}`).set(auth(token)).expect(200);
  return body.item.variants.find((v) => String(v._id) === String(variantId)).stock;
}
