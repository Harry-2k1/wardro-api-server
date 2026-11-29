import { Router } from 'express';
import Joi from 'joi';
import { env } from '../../config/env.js';
import { FITS, LOOK_STYLES, PRICE_BANDS } from '../../constants.js';
import {
  Brand,
  Category,
  Coupon,
  Look,
  Occasion,
  Partner,
  Product,
  Review,
  StyleGuide,
  Subscriber,
  Trend,
} from '../../models/index.js';
import { validate } from '../../middlewares/validate.js';
import { writeLimiter } from '../../middlewares/rateLimit.js';
import { asyncHandler, escapeRegex } from '../../utils/helpers.js';
import { ApiError } from '../../utils/ApiError.js';
import { homeCache, metaCache } from '../../utils/cache.js';
import { composeHome } from '../../services/home.js';
import { getServiceability } from '../../services/serviceability.js';
import { LOOK_CARD_FIELDS } from '../../services/projections.js';

const router = Router();
const cacheFor = (seconds) => (_req, res, next) => {
  res.set('Cache-Control', `public, max-age=${seconds}, stale-while-revalidate=${seconds * 5}`);
  next();
};

router.get(
  '/meta',
  cacheFor(120),
  asyncHandler(async (_req, res) => {
    const meta = await metaCache.wrap('meta', async () => {
      const [categories, occasions, trends, brands] = await Promise.all([
        Category.find({ active: true }).select('name slug gender parent image order isTrending slot').sort({ order: 1 }).lean(),
        Occasion.find({ active: true }).select('name slug tagline image imageWomen subOccasions order').sort({ order: 1 }).lean(),
        Trend.find({ active: true }).select('name slug image order').sort({ order: 1 }).lean(),
        Brand.find({ active: true }).select('name slug logo isFeatured').sort({ isFeatured: -1, name: 1 }).limit(40).lean(),
      ]);
      return {
        categories,
        occasions,
        trends,
        brands,
        fits: FITS,
        styles: LOOK_STYLES,
        priceBands: PRICE_BANDS,
        freeDeliveryThreshold: env.FREE_DELIVERY_THRESHOLD,
        razorpayKeyId: env.razorpayEnabled ? env.RAZORPAY_KEY_ID : 'mock',
      };
    });
    res.json(meta);
  }),
);

router.get(
  '/home',
  validate({
    query: Joi.object({ city: Joi.string().max(60).allow(''), gender: Joi.string().valid('men', 'women').allow('') }),
  }),
  cacheFor(30),
  asyncHandler(async (req, res) => {
    const { city = '', gender = '' } = req.query;
    const sections = await homeCache.wrap(`${city.toLowerCase()}|${gender}`, () =>
      composeHome({ city: city || undefined, gender: gender || undefined }),
    );
    res.json({ sections });
  }),
);

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const filter = { active: true };
    if (req.query.gender) filter.gender = req.query.gender;
    res.json({ items: await Category.find(filter).sort({ order: 1 }).lean() });
  }),
);

router.get(
  '/categories/:gender/:slug',
  asyncHandler(async (req, res) => {
    const category = await Category.findOne({ gender: req.params.gender, slug: req.params.slug, active: true }).lean();
    if (!category) throw ApiError.notFound('Category not found');
    const children = await Category.find({ parent: category._id, active: true }).sort({ order: 1 }).lean();
    res.json({ category, children });
  }),
);

router.get(
  '/occasions',
  asyncHandler(async (_req, res) => {
    res.json({ items: await Occasion.find({ active: true }).sort({ order: 1 }).lean() });
  }),
);

router.get(
  '/occasions/:slug',
  asyncHandler(async (req, res) => {
    const occasion = await Occasion.findOne({ slug: req.params.slug, active: true }).lean();
    if (!occasion) throw ApiError.notFound('Occasion not found');
    res.json({ occasion });
  }),
);

router.get(
  '/trends',
  asyncHandler(async (_req, res) => {
    res.json({ items: await Trend.find({ active: true }).sort({ order: 1 }).lean() });
  }),
);

router.get(
  '/trends/:slug',
  asyncHandler(async (req, res) => {
    const trend = await Trend.findOne({ slug: req.params.slug, active: true }).lean();
    if (!trend) throw ApiError.notFound('Trend not found');
    res.json({ trend });
  }),
);

router.get(
  '/brands',
  asyncHandler(async (req, res) => {
    const filter = { active: true };
    if (req.query.featured === 'true') filter.isFeatured = true;
    if (req.query.new === 'true') filter.newOnWardro = true;
    res.json({ items: await Brand.find(filter).sort({ isFeatured: -1, name: 1 }).limit(200).lean() });
  }),
);

router.get(
  '/brands/:slug',
  asyncHandler(async (req, res) => {
    const brand = await Brand.findOne({ slug: req.params.slug, active: true }).lean();
    if (!brand) throw ApiError.notFound('Brand not found');
    const [productCount, lookCount, categories, reviewStats] = await Promise.all([
      Product.countDocuments({ brand: brand._id, status: 'active' }),
      Look.countDocuments({ brand: brand._id, status: 'active' }),
      Product.aggregate([
        { $match: { brand: brand._id, status: 'active' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'c' } },
        { $unwind: '$c' },
        { $project: { _id: 0, name: '$c.name', slug: '$c.slug', gender: '$c.gender', image: '$c.image', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Review.aggregate([
        { $match: { brand: brand._id, status: 'approved' } },
        { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);
    res.json({
      brand,
      stats: {
        productCount,
        lookCount,
        rating: reviewStats[0] ? { avg: Math.round(reviewStats[0].avg * 10) / 10, count: reviewStats[0].count } : null,
      },
      categories,
    });
  }),
);

router.get(
  '/stores',
  asyncHandler(async (req, res) => {
    const filter = { active: true };
    if (req.query.city) filter.city = new RegExp(`^${escapeRegex(req.query.city)}$`, 'i');
    res.json({ items: await Partner.find(filter).populate('brands', 'name slug').sort({ verified: -1 }).limit(60).lean() });
  }),
);

router.get(
  '/stores/:slug',
  asyncHandler(async (req, res) => {
    const store = await Partner.findOne({ slug: req.params.slug, active: true }).populate('brands', 'name slug logo').lean();
    if (!store) throw ApiError.notFound('Store not found');
    res.json({ store });
  }),
);

router.get(
  '/style-guides',
  asyncHandler(async (_req, res) => {
    const items = await StyleGuide.find({ published: true })
      .select('title slug excerpt cover readMinutes tags publishedAt')
      .sort({ publishedAt: -1 })
      .limit(60)
      .lean();
    res.json({ items });
  }),
);

router.get(
  '/style-guides/:slug',
  asyncHandler(async (req, res) => {
    const guide = await StyleGuide.findOne({ slug: req.params.slug, published: true })
      .populate({ path: 'relatedLooks', select: LOOK_CARD_FIELDS, match: { status: 'active' } })
      .lean();
    if (!guide) throw ApiError.notFound('Guide not found');
    res.json({ guide });
  }),
);

router.get(
  '/coupons',
  cacheFor(60),
  asyncHandler(async (_req, res) => {
    const now = new Date();
    const items = await Coupon.find({
      active: true,
      showOnSite: true,
      $and: [{ $or: [{ validFrom: null }, { validFrom: { $lte: now } }] }, { $or: [{ validTo: null }, { validTo: { $gte: now } }] }],
    })
      .select('code description type value maxDiscount minOrder prepaidOnly firstOrderOnly')
      .sort({ minOrder: 1 })
      .limit(10)
      .lean();
    res.json({ items });
  }),
);

router.get(
  '/serviceability',
  validate({
    query: Joi.object({
      pincode: Joi.string().pattern(/^\d{6}$/).allow(''),
      city: Joi.string().max(60).allow(''),
    }),
  }),
  asyncHandler(async (req, res) => {
    res.json(await getServiceability({ pincode: req.query.pincode || undefined, city: req.query.city || undefined }));
  }),
);

router.get(
  '/search/suggest',
  validate({ query: Joi.object({ q: Joi.string().trim().min(1).max(80).required() }) }),
  asyncHandler(async (req, res) => {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    const [products, looks, brands, occasions, categories] = await Promise.all([
      Product.find({ status: 'active', $or: [{ title: rx }, { typeLabel: rx }, { tags: rx }] })
        .select('title slug media price brand')
        .populate('brand', 'name')
        .sort({ popularity: -1 })
        .limit(6)
        .lean(),
      Look.find({ status: 'active', $or: [{ title: rx }, { tags: rx }, { subOccasion: rx }] })
        .select('title slug media priceCached')
        .limit(4)
        .lean(),
      Brand.find({ active: true, name: rx }).select('name slug logo').limit(4).lean(),
      Occasion.find({ active: true, name: rx }).select('name slug').limit(4).lean(),
      Category.find({ active: true, name: rx }).select('name slug gender').limit(6).lean(),
    ]);
    products.forEach((p) => (p.media = p.media?.slice(0, 1)));
    looks.forEach((l) => (l.media = l.media?.slice(0, 1)));
    res.json({ products, looks, brands, occasions, categories });
  }),
);

router.post(
  '/subscribe',
  writeLimiter,
  validate({
    body: Joi.object({
      contact: Joi.alternatives()
        .try(Joi.string().email(), Joi.string().pattern(/^[6-9]\d{9}$/))
        .required()
        .messages({ 'alternatives.match': 'Enter a valid email or 10-digit mobile number' }),
      consent: Joi.boolean().valid(true).required().messages({ 'any.only': 'Please agree to receive updates' }),
      source: Joi.string().max(40).default('home'),
    }),
  }),
  asyncHandler(async (req, res) => {
    const kind = req.body.contact.includes('@') ? 'email' : 'phone';
    await Subscriber.updateOne(
      { contact: req.body.contact.toLowerCase() },
      { $setOnInsert: { kind, consent: true, source: req.body.source } },
      { upsert: true },
    );
    res.status(201).json({ ok: true });
  }),
);

export default router;
