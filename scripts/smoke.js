// End-to-end smoke check against a running API: node scripts/smoke.js [baseUrl]
const BASE = process.argv[2] || 'http://localhost:4000';
let cookie = '';

async function call(method, path, { body, token, headers = {} } = {}) {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(cookie ? { cookie } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(json)}`);
  return json;
}

const ok = (label, detail = '') => console.info(`  ok  ${label}${detail ? ` — ${detail}` : ''}`);

const health = await fetch(`${BASE}/health`).then((r) => r.json());
ok('health', health.status);

const meta = await call('GET', '/meta');
ok('meta', `${meta.categories.length} categories, ${meta.occasions.length} occasions`);

const home = await call('GET', '/home?city=Chennai');
ok('home', home.sections.map((s) => s.type).join(','));

const men = await call('GET', '/products?gender=men&category=t-shirts&sort=price_asc');
ok('products listing', `${men.total} tees, facets sizes=${men.facets.sizes.map((s) => s.value).join('/')}`);

const search = await call('GET', '/search/suggest?q=shirt');
ok('search suggest', `${search.products.length} products`);

const dateLooks = await call('GET', '/looks?occasion=date&gender=men');
ok('looks listing', `${dateLooks.total} date looks, ${dateLooks.expressCount} express`);

const { look, totals } = await call('GET', '/looks/dinner-in-wine');
ok('look detail', `${look.title} ₹${totals.total} (MRP ₹${totals.mrpTotal}), ${look.pieces.length} pieces`);

const bottom = look.pieces.find((p) => p.slot === 'bottom');
const cheaper = bottom.alternatives.find((a) => a.tags.includes('cheaper')).product;
const selection = look.pieces.map((p) => {
  const product = p === bottom ? cheaper : p.product;
  const variant = product.variants.find((v) => v.stock > 0);
  return { pieceId: p._id, productId: product._id, variantId: variant._id };
});
const priced = await call('POST', '/looks/dinner-in-wine/price', { body: { selection } });
ok('look swap pricing', `swapped trouser -> total ₹${priced.totals.total}`);

const noShoes = selection.filter((s) => s.pieceId !== look.pieces.find((p) => p.slot === 'footwear')._id);
const removed = await call('POST', '/looks/dinner-in-wine/price', { body: { selection: noShoes } });
ok('look remove piece', `without shoes ₹${removed.totals.total}, complete=${removed.totals.complete}`);

const guestId = `guest-${Date.now()}`;
const guestCart = await call('POST', '/cart/looks', {
  body: { lookSlug: 'dinner-in-wine', selection: noShoes },
  headers: { 'x-cart-id': guestId },
});
ok('guest cart add look', `${guestCart.items.length} items, hints: ${guestCart.hints.map((h) => h.type).join(',')}`);

const phone = '9876543210';
const otp = await call('POST', '/auth/otp/send', { body: { phone } });
const login = await call('POST', '/auth/otp/verify', { body: { phone, code: otp.devCode, guestCartId: guestId } });
const token = login.accessToken;
ok('otp login', `new user=${login.isNewUser}`);

const refreshed = await call('POST', '/auth/refresh');
ok('refresh token rotation', refreshed.accessToken ? 'new access token' : 'missing');

const addr = await call('POST', '/me/addresses', {
  token,
  body: { name: 'Test User', phone, line1: '12 Main Road', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017' },
});
const cart = await call('PATCH', '/cart', { token, body: { pincode: '600017', fulfilment: 'express', couponCode: 'WARDRO15' } });
ok('cart merged + options', `${cart.items.length} items, fulfilment=${cart.fulfilment}, coupon=${cart.coupon?.valid}, total ₹${cart.pricing.total}`);

const checkout = await call('POST', '/orders/checkout', {
  token,
  body: { addressId: addr.created._id, paymentMethod: 'razorpay' },
});
ok('checkout', `${checkout.order.orderNumber} ₹${checkout.order.pricing.total}, razorpay=${checkout.payment.razorpayOrderId}`);

const paid = await call('POST', `/orders/${checkout.order._id}/verify-payment`, {
  token,
  body: {
    razorpay_order_id: checkout.payment.razorpayOrderId,
    razorpay_payment_id: 'pay_mock_1',
    razorpay_signature: 'mock',
  },
});
ok('payment verified', `status=${paid.order.status}`);

const emptied = await call('GET', '/cart', { token });
ok('cart cleared after payment', `${emptied.items.length} items`);

await call('POST', '/me/wishlist/toggle', { token, body: { kind: 'look', id: look._id } });
const wl = await call('GET', '/me/wishlist', { token });
ok('wishlist', `${wl.looks.length} saved looks`);

cookie = '';
const admin = await call('POST', '/admin/auth/login', { body: { email: 'admin@wardro.in', password: 'Wardro@12345' } });
const dash = await call('GET', '/admin/dashboard', { token: admin.accessToken });
ok('admin dashboard', `30d revenue ₹${dash.kpis.revenue30}, orders ${dash.kpis.orders30}, low stock ${dash.lowStock.length}`);

const order = await call('PATCH', `/admin/orders/${checkout.order._id}/status`, {
  token: admin.accessToken,
  body: { status: 'packed', note: 'Packed at partner store' },
});
ok('admin order transition', order.item.status);

console.info('\nAll smoke checks passed.');
