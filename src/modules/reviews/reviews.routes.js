import { Router } from 'express';
import Joi from 'joi';
import mongoose from 'mongoose';
import { Look, Order, Product, Review, User } from '../../models/index.js';
import { requireUser } from '../../middlewares/auth.js';
import { objectId, validate } from '../../middlewares/validate.js';
import { writeLimiter } from '../../middlewares/rateLimit.js';
import { asyncHandler, paginated, parsePagination } from '../../utils/helpers.js';
import { ApiError } from '../../utils/ApiError.js';
import { storeFile, uploader } from '../../services/storage.js';

const router = Router();

router.get(
  '/',
  validate({
    query: Joi.object({
      product: objectId(),
      look: objectId(),
      brand: objectId(),
      tab: Joi.string().valid('all', 'photos', 'video', 'fit').default('all'),
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1).max(30),
    }).or('product', 'look', 'brand'),
  }),
  asyncHandler(async (req, res) => {
    const { product, look, brand, tab } = req.query;
    const pg = parsePagination(req.query, { defaultLimit: 10, maxLimit: 30 });
    const filter = { status: 'approved' };
    if (product) filter.product = new mongoose.Types.ObjectId(product);
    if (look) filter.look = new mongoose.Types.ObjectId(look);
    if (brand) filter.brand = new mongoose.Types.ObjectId(brand);
    const listFilter = { ...filter };
    if (tab === 'photos') listFilter['media.kind'] = 'image';
    if (tab === 'video') listFilter['media.kind'] = 'video';
    if (tab === 'fit') listFilter.fit = { $ne: '' };

    const [items, total, summary] = await Promise.all([
      Review.find(listFilter).sort({ featured: -1, createdAt: -1 }).skip(pg.skip).limit(pg.limit).lean(),
      Review.countDocuments(listFilter),
      Review.aggregate([
        { $match: filter },
        {
          $facet: {
            overall: [{ $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }],
            stars: [{ $group: { _id: '$rating', count: { $sum: 1 } } }],
            fit: [{ $match: { fit: { $ne: '' } } }, { $group: { _id: '$fit', count: { $sum: 1 } } }],
          },
        },
      ]),
    ]);
    const s = summary[0];
    res.json({
      ...paginated(items, total, pg),
      summary: {
        avg: s.overall[0] ? Math.round(s.overall[0].avg * 10) / 10 : 0,
        count: s.overall[0]?.count || 0,
        stars: Object.fromEntries(s.stars.map((x) => [x._id, x.count])),
        fit: Object.fromEntries(s.fit.map((x) => [x._id, x.count])),
      },
    });
  }),
);

router.post(
  '/media',
  requireUser,
  writeLimiter,
  uploader({ maxMb: 25, allowVideo: true, maxFiles: 4 }).array('files', 4),
  asyncHandler(async (req, res) => {
    if (!req.files?.length) throw ApiError.badRequest('No files uploaded');
    const items = await Promise.all(req.files.map((f) => storeFile(f, { folder: 'reviews' })));
    res.status(201).json({ items: items.map((i) => ({ url: i.url, kind: i.kind, publicId: i.publicId })) });
  }),
);

router.post(
  '/',
  requireUser,
  writeLimiter,
  validate({
    body: Joi.object({
      kind: Joi.string().valid('product', 'look').required(),
      targetId: objectId().required(),
      rating: Joi.number().integer().min(1).max(5).required(),
      title: Joi.string().trim().max(120).allow(''),
      body: Joi.string().trim().max(2000).allow(''),
      fit: Joi.string().valid('small', 'true', 'large', '').default(''),
      media: Joi.array()
        .items(Joi.object({ url: Joi.string().uri().required(), kind: Joi.string().valid('image', 'video') }))
        .max(4)
        .default([]),
    }),
  }),
  asyncHandler(async (req, res) => {
    const { kind, targetId, ...rest } = req.body;
    const target =
      kind === 'product'
        ? await Product.findById(targetId).select('brand').lean()
        : await Look.findById(targetId).select('brand productIds').lean();
    if (!target) throw ApiError.notFound();

    const purchaseFilter =
      kind === 'product'
        ? { 'items.product': targetId }
        : { 'items.look': targetId };
    const [user, purchased] = await Promise.all([
      User.findById(req.user.id).select('name').lean(),
      Order.exists({ user: req.user.id, status: { $in: ['delivered', 'completed'] }, ...purchaseFilter }),
    ]);

    const review = await Review.create({
      kind,
      [kind]: targetId,
      brand: target.brand,
      user: req.user.id,
      userName: user?.name ? user.name.split(' ')[0] : 'Wardro customer',
      verifiedPurchase: Boolean(purchased),
      ...rest,
      media: rest.media.map((m) => ({ url: m.url, kind: m.kind || 'image', tag: 'lifestyle' })),
    });
    res.status(201).json({ review, message: 'Thanks! Your review will appear once approved.' });
  }),
);

export default router;
