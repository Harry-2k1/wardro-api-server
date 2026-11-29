import request from 'supertest';
import { API, ADMIN, auth, bootstrap, loginAdmin, teardown } from './helpers.js';

let app;
let token;
let me;

beforeAll(async () => {
  app = await bootstrap();
  ({ token, admin: me } = await loginAdmin(app));
});
afterAll(teardown);

describe('admin auth', () => {
  test('rejects a wrong password without revealing which field was wrong', async () => {
    const wrongPassword = await request(app).post(`${API}/admin/auth/login`).send({ email: ADMIN.email, password: 'wrong-password' }).expect(401);
    const unknownEmail = await request(app).post(`${API}/admin/auth/login`).send({ email: 'nobody@wardro.in', password: 'wrong-password' }).expect(401);
    expect(wrongPassword.body.error.message).toBe(unknownEmail.body.error.message);
  });

  test('protected routes need a token', async () => {
    await request(app).get(`${API}/admin/products`).expect(401);
  });

  test('superadmin has full permissions', async () => {
    const { body } = await request(app).get(`${API}/admin/auth/me`).set(auth(token)).expect(200);
    expect(body.admin.permissions).toEqual(['*']);
  });

  test('refresh rotates the session cookie and rejects replay', async () => {
    const login = await request(app).post(`${API}/admin/auth/login`).send(ADMIN).expect(200);
    const cookie = login.headers['set-cookie'];
    await request(app).post(`${API}/admin/auth/refresh`).set('Cookie', cookie).expect(200);
    await request(app).post(`${API}/admin/auth/refresh`).set('Cookie', cookie).expect(401);
  });
});

describe('role-based access', () => {
  let editorToken;

  beforeAll(async () => {
    const created = await request(app)
      .post(`${API}/admin/admins`)
      .set(auth(token))
      .send({ name: 'Catalogue Editor', email: 'editor@wardro.in', password: 'Editor@123456', role: 'editor' })
      .expect(201);
    expect(created.body.item.passwordHash).toBeUndefined();
    ({ token: editorToken } = await loginAdmin(app, { email: 'editor@wardro.in', password: 'Editor@123456' }));
  });

  test('editor can manage the catalogue', async () => {
    await request(app).get(`${API}/admin/products`).set(auth(editorToken)).expect(200);
  });

  test.each(['/admin/orders', '/admin/customers', '/admin/coupons', '/admin/admins'])('editor is forbidden from %s', async (path) => {
    await request(app).get(`${API}${path}`).set(auth(editorToken)).expect(403);
  });

  test('admin list never exposes password hashes', async () => {
    const { body } = await request(app).get(`${API}/admin/admins`).set(auth(token)).expect(200);
    expect(body.items.length).toBeGreaterThanOrEqual(2);
    body.items.forEach((a) => expect(a.passwordHash).toBeUndefined());
  });

  test('admins cannot demote or deactivate themselves, but can re-save their own profile', async () => {
    await request(app).patch(`${API}/admin/admins/${me.id}`).set(auth(token)).send({ role: 'editor' }).expect(400);
    await request(app).patch(`${API}/admin/admins/${me.id}`).set(auth(token)).send({ active: false }).expect(400);
    await request(app).patch(`${API}/admin/admins/${me.id}`).set(auth(token)).send({ name: 'Wardro Admin', role: 'superadmin' }).expect(200);
  });
});

describe('catalogue CRUD', () => {
  let brandId;
  let categoryId;

  beforeAll(async () => {
    const brands = await request(app).get(`${API}/admin/brands?limit=1`).set(auth(token)).expect(200);
    const categories = await request(app).get(`${API}/admin/categories?gender=men&limit=1`).set(auth(token)).expect(200);
    brandId = brands.body.items[0]._id;
    categoryId = categories.body.items[0]._id;
  });

  const product = (overrides = {}) => ({
    title: 'Test Oxford Shirt',
    brand: brandId,
    category: categoryId,
    gender: 'men',
    slot: 'top',
    status: 'draft',
    variants: [{ sku: 'test-oxf-wht-m', color: 'White', colorHex: '#FFFFFF', size: 'M', mrp: 1999, price: 1499, stock: 5 }],
    ...overrides,
  });

  test('validates price against MRP', async () => {
    const bad = product({ variants: [{ sku: 'TEST-BAD', color: 'White', size: 'M', mrp: 999, price: 1499, stock: 1 }] });
    const res = await request(app).post(`${API}/admin/products`).set(auth(token)).send(bad).expect(422);
    expect(JSON.stringify(res.body.error)).toMatch(/exceed MRP/i);
  });

  test('creates, lists, updates and deletes a product', async () => {
    const created = await request(app).post(`${API}/admin/products`).set(auth(token)).send(product()).expect(201);
    const id = created.body.item._id;
    expect(created.body.item.slug).toBe('test-oxford-shirt');
    expect(created.body.item.variants[0].sku).toBe('TEST-OXF-WHT-M');

    const list = await request(app).get(`${API}/admin/products?q=TEST-OXF&status=draft`).set(auth(token)).expect(200);
    expect(list.body.items.map((p) => p._id)).toContain(id);

    const variantId = created.body.item.variants[0]._id;
    const updated = await request(app)
      .patch(`${API}/admin/products/${id}`)
      .set(auth(token))
      .send({ variants: [{ _id: variantId, sku: 'TEST-OXF-WHT-M', color: 'White', colorHex: '#FFFFFF', size: 'M', mrp: 1999, price: 1299, stock: 9 }] })
      .expect(200);
    expect(updated.body.item.variants[0]).toMatchObject({ _id: variantId, price: 1299, stock: 9 });

    await request(app).delete(`${API}/admin/products/${id}`).set(auth(token)).expect(200);
    await request(app).get(`${API}/admin/products/${id}`).set(auth(token)).expect(404);
  });

  test('refuses to delete a brand that still has products', async () => {
    const res = await request(app).delete(`${API}/admin/brands/${brandId}`).set(auth(token)).expect(409);
    expect(res.body.error.message).toMatch(/still used/i);
  });

  test('home sections can be reordered', async () => {
    const { body } = await request(app).get(`${API}/admin/home-sections?limit=200`).set(auth(token)).expect(200);
    const ids = body.items.map((s) => s._id).reverse();
    await request(app).post(`${API}/admin/home-sections/reorder`).set(auth(token)).send({ ids }).expect(200);
    const after = await request(app).get(`${API}/admin/home-sections?limit=200&sort=order:asc`).set(auth(token)).expect(200);
    expect(after.body.items.map((s) => s._id)).toEqual(ids);
  });
});
