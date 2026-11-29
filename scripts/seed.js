import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import * as M from '../src/models/index.js';
import { refreshLook } from '../src/services/lookDenormalise.js';
import { recomputeRatings } from '../src/services/ratings.js';
import { slugify } from '../src/utils/helpers.js';
import * as D from './seedData.js';

const log = (...args) => console.info('[seed]', ...args);

// Deterministic pseudo-random stock so repeated seeds look the same.
function stockFor(seed) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const r = h % 100;
  if (r < 6) return 0;
  if (r < 18) return 1 + (r % 3);
  return 8 + (r % 30);
}

export async function seed({ reset = true } = {}) {
  if (reset) {
    log('Clearing collections');
    await Promise.all(Object.values(M).map((Model) => Model.deleteMany({})));
  }

  const brands = {};
  for (const b of D.brands) {
    const doc = await M.Brand.create({
      name: b.name,
      tagline: b.tagline,
      story: b.story,
      city: b.city,
      genders: b.genders,
      isFeatured: Boolean(b.isFeatured),
      newOnWardro: Boolean(b.newOnWardro),
      hero: { url: b.hero, alt: b.name, kind: 'image', tag: 'lifestyle' },
      followers: 120 + b.name.length * 17,
    });
    brands[b.key] = doc;
  }
  log(`${D.brands.length} brands`);

  const partners = {};
  for (const p of D.partners) {
    partners[p.key] = await M.Partner.create({
      name: p.name,
      style: p.style,
      description: p.description,
      city: p.city,
      address: p.address,
      pincode: p.pincode,
      location: { type: 'Point', coordinates: p.coordinates },
      image: p.image,
      brands: p.brands.map((k) => brands[k]._id),
      verified: p.verified,
      expressEnabled: p.expressEnabled,
      availableToday: p.availableToday,
    });
  }
  await M.ServiceZone.insertMany(D.zones);
  log(`${D.partners.length} partners, ${D.zones.length} service zones`);

  const categories = {};
  for (const gender of ['men', 'women']) {
    let order = 1;
    for (const c of D.categories[gender]) {
      categories[c.key] = await M.Category.create({ ...c, gender, order: order++ });
    }
  }

  const occasions = {};
  let order = 1;
  for (const o of D.occasions) occasions[o.slug] = await M.Occasion.create({ ...o, order: order++ });

  const trends = {};
  order = 1;
  for (const t of D.trends) trends[t.slug] = await M.Trend.create({ ...t, order: order++ });
  log('categories, occasions and trends');

  const products = {};
  const daysAgo = (n) => new Date(Date.now() - n * 86_400_000);
  let i = 0;
  for (const p of D.products) {
    i += 1;
    const variants = [];
    for (const [color, hex] of p.colors) {
      for (const size of p.sizes) {
        const sku = `${slugify(p.key).toUpperCase().replace(/-/g, '')}-${slugify(color).toUpperCase().replace(/-/g, '')}-${size}`.slice(0, 40);
        variants.push({ sku, color, colorHex: hex, size, mrp: p.mrp, price: p.price, stock: stockFor(sku) });
      }
    }
    // Guarantee every product has sellable stock in its most common size.
    variants[Math.min(1, variants.length - 1)].stock = Math.max(variants[Math.min(1, variants.length - 1)].stock, 12);

    const media = p.colors.flatMap(([color, , image], idx) =>
      idx === 0
        ? [
            { url: image, alt: `${p.title} — ${color}`, tag: 'front' },
            { url: p.colors[1]?.[2] || image, alt: `${p.title} — detail`, tag: 'detail' },
            { url: image, alt: `${p.title} — on model`, tag: 'model' },
          ]
        : [{ url: image, alt: `${p.title} — ${color}`, tag: 'front' }],
    );

    products[p.key] = await M.Product.create({
      title: p.title,
      brand: brands[p.brand]._id,
      partner: partners[p.partner]?._id,
      category: categories[p.cat]._id,
      gender: p.gender,
      slot: p.slot,
      typeLabel: p.typeLabel,
      description: p.description,
      fit: p.fit,
      specs: (p.specs || []).map(([label, value]) => ({ label, value })),
      care: p.care || [],
      sizeFit: { modelInfo: p.modelInfo || '', fitNote: p.fitNote || '', chart: p.chart || null },
      story: p.story || { title: '', image: '', points: [] },
      media,
      variants,
      occasions: p.occasions.map((s) => occasions[s]._id),
      trends: p.trends.map((s) => trends[s]._id),
      styles: p.styles,
      tags: [p.typeLabel.toLowerCase(), ...p.occasions, ...(p.styles || [])],
      isNewDrop: Boolean(p.newDrop),
      isBestseller: Boolean(p.bestseller),
      isTrending: Boolean(p.trending),
      isExpressEligible: Boolean(p.express),
      isBuyTryEligible: Boolean(p.buyTry),
      popularity: 400 - i * 7 + (p.bestseller ? 300 : 0),
      status: 'active',
      publishedAt: daysAgo(p.newDrop ? i % 7 : 20 + i),
    });
  }
  log(`${D.products.length} products`);

  const looks = {};
  for (const l of D.looks) {
    const doc = new M.Look({
      title: l.title,
      gender: l.gender,
      occasion: occasions[l.occasion]._id,
      subOccasion: l.sub,
      style: l.style,
      styleLabel: l.styleLabel,
      description: l.why.body,
      whyItWorks: l.why,
      media: [
        { url: l.image, alt: l.title, tag: 'full' },
        ...l.pieces.slice(0, 3).map(([, label, key]) => ({ url: products[key].media[0].url, alt: label, tag: 'detail' })),
      ],
      pieces: l.pieces.map(([slot, label, key, opts = {}]) => ({
        slot,
        label,
        product: products[key]._id,
        optional: Boolean(opts.optional),
        alternatives: (opts.alts || []).map(([altKey, ...tags]) => ({ product: products[altKey]._id, tags })),
      })),
      finishingTouches: (l.finishing || []).map((k) => products[k]._id),
      brand: brands[l.brand]._id,
      partner: partners[l.partner]?._id,
      trends: (l.trends || []).map((s) => trends[s]._id),
      tags: l.tags,
      bundleDiscountPct: l.bundle || 0,
      isFeatured: l.featured,
      status: 'active',
      savesCount: 40 + l.title.length * 4,
      popularity: l.featured ? 500 : 200,
    });
    await doc.save();
    looks[l.key] = await refreshLook(doc);
  }
  for (const [key, list] of Object.entries(D.variations)) {
    looks[key].variations = list.map(([label, target]) => ({ label, look: looks[target]._id }));
    await looks[key].save();
  }
  log(`${D.looks.length} looks`);

  await M.Banner.insertMany(D.banners);
  await M.Coupon.insertMany(D.coupons);
  await M.HomeSection.insertMany(D.homeSections.map((s, idx) => ({ ...s, order: (idx + 1) * 10, config: s.config || {} })));
  for (const g of D.styleGuides) {
    await M.StyleGuide.create({
      title: g.title,
      excerpt: g.excerpt,
      cover: g.cover,
      tags: g.tags,
      body: D.styleGuideBody(g.title),
      readMinutes: 4,
      relatedLooks: g.looks.map((k) => looks[k]._id),
      published: true,
    });
  }
  log('banners, coupons, home sections, style guides');

  for (const [idx, r] of D.demoReviews.entries()) {
    const user = await M.User.create({ phone: `90000000${String(idx).padStart(2, '0')}`, name: r.name });
    const product = products[r.product];
    const review = await M.Review.create({
      kind: 'product',
      product: product._id,
      brand: product.brand,
      user: user._id,
      userName: r.name,
      rating: r.rating,
      title: r.title,
      body: r.body,
      fit: r.fit,
      verifiedPurchase: true,
      status: 'approved',
    });
    await recomputeRatings(review);
  }
  log('demo reviews');

  const email = process.env.SEED_ADMIN_EMAIL || 'admin@wardro.in';
  const password = process.env.SEED_ADMIN_PASSWORD || 'Wardro@12345';
  if (!(await M.Admin.exists({ email }))) {
    await M.Admin.create({ name: 'Wardro Admin', email, role: 'superadmin', passwordHash: await bcrypt.hash(password, 12) });
    log(`superadmin created: ${email} / ${password}  (change this password after first login)`);
  }

  await Promise.all(Object.values(M).map((Model) => Model.syncIndexes()));
  log('done');
}

const isDirectRun = import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  if (env.isProd && !process.argv.includes('--force')) {
    console.error('Refusing to reset a production database. Pass --force if you really mean it.');
    process.exit(1);
  }
  connectDb()
    .then(() => seed({ reset: true }))
    .then(() => disconnectDb())
    .catch(async (err) => {
      console.error(err);
      await mongoose.disconnect();
      process.exit(1);
    });
}
