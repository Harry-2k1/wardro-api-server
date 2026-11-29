import { Router } from 'express';
import Joi from 'joi';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../../constants.js';
import {
  Admin,
  Banner,
  Brand,
  Category,
  Coupon,
  HomeSection,
  Look,
  Occasion,
  Order,
  Partner,
  Product,
  Review,
  ServiceZone,
  StyleGuide,
  Subscriber,
  Trend,
  User,
} from '../../models/index.js';
import { can, requireAdmin } from '../../middlewares/auth.js';
import { objectId, validate } from '../../middlewares/validate.js';
import { crudRouter } from '../../utils/crud.js';
import { asyncHandler, escapeRegex, paginated, parsePagination, toList } from '../../utils/helpers.js';
import { ApiError } from '../../utils/ApiError.js';
import { invalidatePublicCaches } from '../../utils/cache.js';
import { refreshLook, refreshLooksForProduct } from '../../services/lookDenormalise.js';
import { recomputeRatings } from '../../services/ratings.js';
import { storeFile, uploader } from '../../services/storage.js';
import { transitionOrder } from '../../services/orders.js';
import { loadLook, priceSelection } from '../../services/looks.js';
import adminAuthRoutes from '../auth/adminAuth.routes.js';
import * as S from './schemas.js';

const router = Router();
router.use('/auth', adminAuthRoutes);
router.use(requireAdmin);

const eq = (field, cast = (v) => v) => (q) => (q[field] !== undefined && q[field] !== '' ? { [field]: cast(q[field]) } : {});
const bool = (v) => v === true || v === 'true';
const merge =
  (...fns) =>
  (q) =>
    Object.assign({}, ...fns.map((f) => f(q)));

const guardInUse = (checks) => async (doc) => {
  for (const [Model, field, label] of checks) {
    if (await Model.exists({ [field]: doc._id })) throw ApiError.conflict(`This is still used by ${label}. Archive it instead.`);
  }
};

// ---------- Catalogue ----------
router.use(
  '/brands',
  crudRouter({
    Model: Brand,
    permission: 'catalog',
    create: S.brandSchema,
    searchFields: ['name', 'slug'],
    sort: { name: 1 },
    filters: merge(eq('isFeatured', bool), eq('active', bool)),
    beforeDelete: guardInUse([[Product, 'brand', 'products']]),
  }),
);

router.use(
  '/categories',
  crudRouter({
    Model: Category,
    permission: 'catalog',
    create: S.categorySchema,
    searchFields: ['name', 'slug'],
    populate: [{ path: 'parent', select: 'name slug' }],
    sort: { gender: 1, order: 1 },
    filters: merge(eq('gender'), eq('active', bool)),
    beforeDelete: guardInUse([
      [Product, 'category', 'products'],
      [Category, 'parent', 'sub-categories'],
    ]),
  }),
);

router.use(
  '/occasions',
  crudRouter({
    Model: Occasion,
    permission: 'catalog',
    create: S.occasionSchema,
    searchFields: ['name', 'slug'],
    sort: { order: 1 },
    beforeDelete: guardInUse([[Look, 'occasion', 'looks']]),
  }),
);

router.use(
  '/trends',
  crudRouter({ Model: Trend, permission: 'catalog', create: S.trendSchema, searchFields: ['name'], sort: { order: 1 } }),
);

router.use(
  '/products',
  crudRouter({
    Model: Product,
    permission: 'catalog',
    create: S.productSchema,
    searchFields: ['title', 'slug', 'variants.sku', 'tags'],
    listSelect:
      'title slug brand category gender slot typeLabel media price mrp discountPct totalStock status isExpressEligible isBuyTryEligible isNewDrop isBestseller updatedAt variants.stock variants._id variants.size variants.color variants.price variants.mrp variants.sku',
    listPopulate: [
      { path: 'brand', select: 'name' },
      { path: 'category', select: 'name gender' },
    ],
    populate: [
      { path: 'brand', select: 'name slug' },
      { path: 'category', select: 'name slug gender' },
    ],
    filters: async (q) => {
      const f = merge(eq('status'), eq('gender'), eq('slot'), eq('isExpressEligible', bool))(q);
      if (q.brand && mongoose.isValidObjectId(q.brand)) f.brand = q.brand;
      if (q.category && mongoose.isValidObjectId(q.category)) f.category = q.category;
      if (q.lowStock === 'true') f['variants.stock'] = { $lte: 3 };
      if (q.ids) f._id = { $in: toList(q.ids).filter(mongoose.isValidObjectId) };
      return f;
    },
    afterSave: async (doc) => refreshLooksForProduct(doc._id),
    beforeDelete: async (doc) => {
      if (await Order.exists({ 'items.product': doc._id })) {
        throw ApiError.conflict('This product has orders. Archive it instead of deleting.');
      }
      if (await Look.exists({ 'pieces.product': doc._id })) {
        throw ApiError.conflict('This product is used in looks. Remove it from those looks first.');
      }
    },
  }),
);

router.post(
  '/looks/preview',
  can('catalog'),
  validate({ body: Joi.object({ id: objectId().required() }) }),
  asyncHandler(async (req, res) => {
    const look = await loadLook(req.body.id, { activeOnly: false });
    const selection = look.pieces
      .filter((p) => p.defaultVariant)
      .map((p) => ({ pieceId: p._id, productId: p.product._id, variantId: p.defaultVariant }));
    const { totals } = priceSelection(look, selection);
    res.json({ totals });
  }),
);

router.use(
  '/looks',
  crudRouter({
    Model: Look,
    permission: 'catalog',
    create: S.lookSchema,
    searchFields: ['title', 'slug', 'tags'],
    listSelect:
      'title slug gender occasion media priceCached mrpCached pieceCount pieceSummary isExpress isBuyTryEligible isFeatured status savesCount updatedAt',
    listPopulate: [{ path: 'occasion', select: 'name' }],
    populate: [
      { path: 'pieces.product', select: 'title slug media price variants typeLabel slot' },
      { path: 'pieces.alternatives.product', select: 'title slug media price typeLabel' },
      { path: 'finishingTouches', select: 'title slug media price' },
      { path: 'variations.look', select: 'title slug' },
      { path: 'occasion', select: 'name slug' },
    ],
    filters: async (q) => {
      const f = merge(eq('status'), eq('gender'), eq('isFeatured', bool))(q);
      if (q.occasion && mongoose.isValidObjectId(q.occasion)) f.occasion = q.occasion;
      return f;
    },
    afterSave: async (doc) => refreshLook(doc),
  }),
);

// ---------- Partners & service zones ----------
router.use(
  '/partners',
  crudRouter({
    Model: Partner,
    permission: 'partners',
    create: S.partnerSchema,
    searchFields: ['name', 'city', 'slug'],
    populate: [{ path: 'brands', select: 'name' }],
    filters: merge(eq('city'), eq('verified', bool)),
    beforeDelete: guardInUse([[Product, 'partner', 'products']]),
  }),
);

router.use(
  '/zones',
  crudRouter({
    Model: ServiceZone,
    permission: 'partners',
    create: S.zoneSchema,
    searchFields: ['name', 'city', 'pincodes'],
    sort: { city: 1 },
  }),
);

// ---------- Commerce ----------
router.use(
  '/coupons',
  crudRouter({
    Model: Coupon,
    permission: 'coupons',
    create: S.couponSchema,
    searchFields: ['code', 'description'],
    filters: merge(eq('active', bool)),
  }),
);

router.get(
  '/orders',
  can('orders'),
  asyncHandler(async (req, res) => {
    const pg = parsePagination(req.query, { defaultLimit: 25, maxLimit: 100 });
    const filter = {};
    if (req.query.status) filter.status = { $in: toList(req.query.status) };
    if (req.query.fulfilment) filter.fulfilment = req.query.fulfilment;
    if (req.query.mode) filter.mode = req.query.mode;
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
    }
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(req.query.q), 'i');
      filter.$or = [{ orderNumber: rx }, { 'address.phone': rx }, { 'address.name': rx }];
    }
    const [items, total] = await Promise.all([
      Order.find(filter)
        .select('orderNumber user address.name address.phone address.city fulfilment mode pricing.total payment status createdAt items.qty')
        .sort({ createdAt: -1 })
        .skip(pg.skip)
        .limit(pg.limit)
        .lean(),
      Order.countDocuments(filter),
    ]);
    res.json(paginated(items, total, pg));
  }),
);

router.get(
  '/orders/:id',
  can('orders'),
  validate({ params: Joi.object({ id: objectId().required() }) }),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name phone email ordersCount').lean();
    if (!order) throw ApiError.notFound();
    res.json({ item: order });
  }),
);

router.patch(
  '/orders/:id/status',
  can('orders'),
  validate({
    params: Joi.object({ id: objectId().required() }),
    body: Joi.object({
      status: Joi.string()
        .valid(...ORDER_STATUSES)
        .required(),
      note: Joi.string().max(300).allow(''),
    }),
  }),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw ApiError.notFound();
    const updated = await transitionOrder(order, req.body.status, { note: req.body.note, by: `admin:${req.admin.id}` });
    res.json({ item: updated });
  }),
);

router.get(
  '/customers',
  can('customers'),
  asyncHandler(async (req, res) => {
    const pg = parsePagination(req.query, { defaultLimit: 25, maxLimit: 100 });
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(req.query.q), 'i');
      filter.$or = [{ phone: rx }, { name: rx }, { email: rx }];
    }
    const [items, total] = await Promise.all([
      User.find(filter).select('-addresses').sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).lean(),
      User.countDocuments(filter),
    ]);
    res.json(paginated(items, total, pg));
  }),
);

router.get(
  '/customers/:id',
  can('customers'),
  validate({ params: Joi.object({ id: objectId().required() }) }),
  asyncHandler(async (req, res) => {
    const [user, orders, spend] = await Promise.all([
      User.findById(req.params.id).lean(),
      Order.find({ user: req.params.id }).select('orderNumber status pricing.total createdAt').sort({ createdAt: -1 }).limit(50).lean(),
      Order.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(req.params.id), 'payment.status': 'paid' } },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } },
      ]),
    ]);
    if (!user) throw ApiError.notFound();
    res.json({ item: user, orders, lifetimeValue: spend[0]?.total || 0 });
  }),
);

router.patch(
  '/customers/:id',
  can('customers'),
  validate({
    params: Joi.object({ id: objectId().required() }),
    body: Joi.object({ status: Joi.string().valid('active', 'blocked').required() }),
  }),
  asyncHandler(async (req, res) => {
    const user = await User.findByIdAndUpdate(req.params.id, { status: req.body.status }, { returnDocument: 'after' });
    if (!user) throw ApiError.notFound();
    res.json({ item: user });
  }),
);

router.get(
  '/reviews',
  can('reviews'),
  asyncHandler(async (req, res) => {
    const pg = parsePagination(req.query, { defaultLimit: 25, maxLimit: 100 });
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.kind) filter.kind = req.query.kind;
    const [items, total] = await Promise.all([
      Review.find(filter)
        .populate('product', 'title slug')
        .populate('look', 'title slug')
        .populate('user', 'name phone')
        .sort({ createdAt: -1 })
        .skip(pg.skip)
        .limit(pg.limit)
        .lean(),
      Review.countDocuments(filter),
    ]);
    res.json(paginated(items, total, pg));
  }),
);

router.patch(
  '/reviews/:id',
  can('reviews'),
  validate({
    params: Joi.object({ id: objectId().required() }),
    body: Joi.object({ status: Joi.string().valid('pending', 'approved', 'rejected'), featured: Joi.boolean() }).min(1),
  }),
  asyncHandler(async (req, res) => {
    const review = await Review.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
    if (!review) throw ApiError.notFound();
    await recomputeRatings(review);
    invalidatePublicCaches();
    res.json({ item: review });
  }),
);

// ---------- CMS ----------
router.use(
  '/banners',
  crudRouter({
    Model: Banner,
    permission: 'cms',
    create: S.bannerSchema,
    searchFields: ['title', 'eyebrow'],
    sort: { placement: 1, order: 1 },
    filters: merge(eq('placement')),
  }),
);

router.post(
  '/home-sections/reorder',
  can('cms'),
  validate({ body: Joi.object({ ids: Joi.array().items(objectId()).min(1).max(60).required() }) }),
  asyncHandler(async (req, res) => {
    await HomeSection.bulkWrite(
      req.body.ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { order: (index + 1) * 10 } } })),
    );
    invalidatePublicCaches();
    res.json({ ok: true });
  }),
);

router.use(
  '/home-sections',
  crudRouter({
    Model: HomeSection,
    permission: 'cms',
    create: S.homeSectionSchema,
    searchFields: ['title', 'type'],
    sort: { order: 1 },
  }),
);

router.use(
  '/style-guides',
  crudRouter({
    Model: StyleGuide,
    permission: 'cms',
    create: S.styleGuideSchema,
    searchFields: ['title', 'slug', 'tags'],
    sort: { updatedAt: -1 },
    listSelect: 'title slug cover published publishedAt readMinutes updatedAt',
  }),
);

router.get(
  '/subscribers',
  can('cms'),
  asyncHandler(async (req, res) => {
    if (req.query.format === 'csv') {
      const all = await Subscriber.find().sort({ createdAt: -1 }).lean();
      const csv = ['contact,kind,source,created_at']
        .concat(all.map((s) => [s.contact, s.kind, s.source, s.createdAt.toISOString()].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')))
        .join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="wardro-subscribers.csv"');
      return res.send(csv);
    }
    const pg = parsePagination(req.query, { defaultLimit: 50, maxLimit: 200 });
    const [items, total] = await Promise.all([
      Subscriber.find().sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).lean(),
      Subscriber.countDocuments(),
    ]);
    res.json(paginated(items, total, pg));
  }),
);

// ---------- Uploads ----------
router.post(
  '/uploads',
  can('uploads'),
  uploader({ maxMb: 40, allowVideo: true, maxFiles: 10 }).array('files', 10),
  asyncHandler(async (req, res) => {
    if (!req.files?.length) throw ApiError.badRequest('No files uploaded');
    const folder = /^[a-z-]{1,30}$/.test(req.query.folder || '') ? req.query.folder : 'catalog';
    const items = await Promise.all(req.files.map((f) => storeFile(f, { folder })));
    res.status(201).json({ items });
  }),
);

// ---------- Dashboard ----------
router.get(
  '/dashboard',
  can('dashboard'),
  asyncHandler(async (_req, res) => {
    const since30 = new Date(Date.now() - 30 * 86_400_000);
    const startToday = new Date();
    startToday.setHours(0, 0, 0, 0);
    const paid = { 'payment.status': { $in: ['paid', 'cod_pending'] }, status: { $nin: ['cancelled', 'refunded'] } };

    const [kpis, today, series, statusCounts, topProducts, topLooks, lowStock, pendingReviews, newCustomers] =
      await Promise.all([
        Order.aggregate([
          { $match: { ...paid, createdAt: { $gte: since30 } } },
          { $group: { _id: null, revenue: { $sum: '$pricing.total' }, orders: { $sum: 1 } } },
        ]),
        Order.aggregate([
          { $match: { ...paid, createdAt: { $gte: startToday } } },
          { $group: { _id: null, revenue: { $sum: '$pricing.total' }, orders: { $sum: 1 } } },
        ]),
        Order.aggregate([
          { $match: { ...paid, createdAt: { $gte: since30 } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } },
              revenue: { $sum: '$pricing.total' },
              orders: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        Order.aggregate([
          { $match: { ...paid, createdAt: { $gte: since30 } } },
          { $unwind: '$items' },
          { $group: { _id: '$items.product', title: { $first: '$items.title' }, qty: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } },
          { $sort: { qty: -1 } },
          { $limit: 8 },
        ]),
        Order.aggregate([
          { $match: { ...paid, createdAt: { $gte: since30 } } },
          { $unwind: '$items' },
          { $match: { 'items.look': { $ne: null } } },
          { $group: { _id: { look: '$items.look', group: '$items.lookGroupId' }, title: { $first: '$items.lookTitle' } } },
          { $group: { _id: '$_id.look', title: { $first: '$title' }, sold: { $sum: 1 } } },
          { $sort: { sold: -1 } },
          { $limit: 8 },
        ]),
        Product.aggregate([
          { $match: { status: 'active' } },
          { $unwind: '$variants' },
          { $match: { 'variants.stock': { $lte: 3 } } },
          { $project: { title: 1, sku: '$variants.sku', size: '$variants.size', color: '$variants.color', stock: '$variants.stock' } },
          { $sort: { stock: 1 } },
          { $limit: 15 },
        ]),
        Review.countDocuments({ status: 'pending' }),
        User.countDocuments({ createdAt: { $gte: since30 } }),
      ]);

    const revenue30 = kpis[0]?.revenue || 0;
    const orders30 = kpis[0]?.orders || 0;
    res.json({
      kpis: {
        revenue30,
        orders30,
        aov30: orders30 ? Math.round(revenue30 / orders30) : 0,
        revenueToday: today[0]?.revenue || 0,
        ordersToday: today[0]?.orders || 0,
        newCustomers30: newCustomers,
        pendingReviews,
      },
      series: series.map((s) => ({ date: s._id, revenue: s.revenue, orders: s.orders })),
      statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
      topProducts,
      topLooks,
      lowStock,
    });
  }),
);

// ---------- Admin users ----------
const adminUsers = Router();
adminUsers.use(can('admins'));

adminUsers.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json({ items: await Admin.find().select('-passwordHash').sort({ createdAt: -1 }).lean() });
  }),
);

adminUsers.post(
  '/',
  validate({ body: S.adminUserSchema.fork(['password'], (s) => s.required()) }),
  asyncHandler(async (req, res) => {
    const { password, ...rest } = req.body;
    const admin = await Admin.create({ ...rest, passwordHash: await bcrypt.hash(password, 12) });
    res.status(201).json({ item: { ...admin.toJSON(), passwordHash: undefined } });
  }),
);

adminUsers.patch(
  '/:id',
  validate({
    params: Joi.object({ id: objectId().required() }),
    body: S.adminUserSchema.fork(['name', 'email', 'role'], (s) => s.optional()),
  }),
  asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.params.id);
    if (!admin) throw ApiError.notFound();
    const isSelf = String(admin._id) === String(req.admin.id);
    if (isSelf && ((req.body.role && req.body.role !== admin.role) || req.body.active === false)) {
      throw ApiError.badRequest('You cannot change your own role or deactivate yourself');
    }
    const { password, ...rest } = req.body;
    admin.set(rest);
    if (password) admin.passwordHash = await bcrypt.hash(password, 12);
    await admin.save();
    res.json({ item: { ...admin.toJSON(), passwordHash: undefined } });
  }),
);

router.use('/admins', adminUsers);

export default router;
