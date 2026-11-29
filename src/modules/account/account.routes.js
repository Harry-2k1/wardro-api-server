import { Router } from 'express';
import Joi from 'joi';
import { Brand, Look, Product, RecentlyViewed, User, Wishlist } from '../../models/index.js';
import { requireUser } from '../../middlewares/auth.js';
import { objectId, validate } from '../../middlewares/validate.js';
import { asyncHandler } from '../../utils/helpers.js';
import { ApiError } from '../../utils/ApiError.js';
import { LOOK_CARD_FIELDS, PRODUCT_CARD_FIELDS } from '../../services/projections.js';

const router = Router();
router.use(requireUser);

router.patch(
  '/profile',
  validate({
    body: Joi.object({
      name: Joi.string().trim().max(80),
      email: Joi.string().email().allow(''),
      gender: Joi.string().valid('men', 'women', 'other', ''),
      marketingOptIn: Joi.boolean(),
      preferredSizes: Joi.object({
        top: Joi.string().max(8).allow(''),
        bottom: Joi.string().max(8).allow(''),
        footwear: Joi.string().max(8).allow(''),
      }),
    }).min(1),
  }),
  asyncHandler(async (req, res) => {
    const user = await User.findByIdAndUpdate(req.user.id, { $set: req.body }, { returnDocument: 'after', runValidators: true });
    res.json({ user });
  }),
);

const addressBody = Joi.object({
  label: Joi.string().max(20).default('Home'),
  name: Joi.string().trim().max(80).required(),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).required(),
  line1: Joi.string().trim().max(160).required(),
  line2: Joi.string().trim().max(160).allow(''),
  landmark: Joi.string().trim().max(120).allow(''),
  city: Joi.string().trim().max(60).required(),
  state: Joi.string().trim().max(60).required(),
  pincode: Joi.string().pattern(/^\d{6}$/).required(),
  isDefault: Joi.boolean().default(false),
});

router.get(
  '/addresses',
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select('addresses').lean();
    res.json({ items: user?.addresses || [] });
  }),
);

router.post(
  '/addresses',
  validate({ body: addressBody }),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (user.addresses.length >= 10) throw ApiError.badRequest('You can save up to 10 addresses');
    const makeDefault = req.body.isDefault || user.addresses.length === 0;
    if (makeDefault) user.addresses.forEach((a) => (a.isDefault = false));
    user.addresses.push({ ...req.body, isDefault: makeDefault });
    await user.save();
    res.status(201).json({ items: user.addresses, created: user.addresses.at(-1) });
  }),
);

router.put(
  '/addresses/:id',
  validate({ params: Joi.object({ id: objectId().required() }), body: addressBody }),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.id);
    if (!address) throw ApiError.notFound('Address not found');
    if (req.body.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
    address.set(req.body);
    await user.save();
    res.json({ items: user.addresses });
  }),
);

router.delete(
  '/addresses/:id',
  validate({ params: Joi.object({ id: objectId().required() }) }),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.id);
    if (!address) throw ApiError.notFound('Address not found');
    const wasDefault = address.isDefault;
    address.deleteOne();
    if (wasDefault && user.addresses[0]) user.addresses[0].isDefault = true;
    await user.save();
    res.json({ items: user.addresses });
  }),
);

const WISHLIST_FIELDS = { product: 'products', look: 'looks', brand: 'brands' };
const WISHLIST_MODELS = { product: Product, look: Look, brand: Brand };

router.get(
  '/wishlist',
  asyncHandler(async (req, res) => {
    const list = await Wishlist.findOne({ user: req.user.id })
      .populate({
        path: 'products',
        select: PRODUCT_CARD_FIELDS,
        match: { status: 'active' },
        populate: { path: 'brand', select: 'name slug' },
      })
      .populate({ path: 'looks', select: LOOK_CARD_FIELDS, match: { status: 'active' } })
      .populate({ path: 'brands', select: 'name slug logo tagline hero', match: { active: true } })
      .lean();
    res.json({ products: list?.products || [], looks: list?.looks || [], brands: list?.brands || [] });
  }),
);

router.get(
  '/wishlist/ids',
  asyncHandler(async (req, res) => {
    const list = await Wishlist.findOne({ user: req.user.id }).lean();
    res.json({ products: list?.products || [], looks: list?.looks || [], brands: list?.brands || [] });
  }),
);

router.post(
  '/wishlist/toggle',
  validate({
    body: Joi.object({ kind: Joi.string().valid('product', 'look', 'brand').required(), id: objectId().required() }),
  }),
  asyncHandler(async (req, res) => {
    const { kind, id } = req.body;
    const field = WISHLIST_FIELDS[kind];
    if (!(await WISHLIST_MODELS[kind].exists({ _id: id }))) throw ApiError.notFound();

    const list = (await Wishlist.findOne({ user: req.user.id })) || new Wishlist({ user: req.user.id });
    const exists = list[field].some((x) => String(x) === id);
    if (exists) list[field].pull(id);
    else list[field].unshift(id);
    await list.save();

    const delta = exists ? -1 : 1;
    if (kind === 'look') await Look.updateOne({ _id: id }, { $inc: { savesCount: delta } });
    if (kind === 'brand') await Brand.updateOne({ _id: id }, { $inc: { followers: delta } });
    res.json({ saved: !exists, products: list.products, looks: list.looks, brands: list.brands });
  }),
);

router.get(
  '/recently-viewed',
  asyncHandler(async (req, res) => {
    const rv = await RecentlyViewed.findOne({ user: req.user.id }).lean();
    const items = rv?.items || [];
    const productIds = items.filter((i) => i.kind === 'product').map((i) => i.ref);
    const lookIds = items.filter((i) => i.kind === 'look').map((i) => i.ref);
    const [products, looks] = await Promise.all([
      Product.find({ _id: { $in: productIds }, status: 'active' })
        .select(PRODUCT_CARD_FIELDS)
        .populate('brand', 'name slug')
        .lean(),
      Look.find({ _id: { $in: lookIds }, status: 'active' }).select(LOOK_CARD_FIELDS).lean(),
    ]);
    const order = (list, ids) => ids.map((id) => list.find((x) => String(x._id) === String(id))).filter(Boolean);
    res.json({ products: order(products, productIds), looks: order(looks, lookIds) });
  }),
);

router.post(
  '/recently-viewed',
  validate({
    body: Joi.object({
      items: Joi.array()
        .items(Joi.object({ kind: Joi.string().valid('product', 'look').required(), ref: objectId().required() }))
        .min(1)
        .max(20)
        .required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const rv = (await RecentlyViewed.findOne({ user: req.user.id })) || new RecentlyViewed({ user: req.user.id });
    const incoming = req.body.items.map((i) => ({ ...i, at: new Date() }));
    const keys = new Set(incoming.map((i) => `${i.kind}:${i.ref}`));
    rv.items = [...incoming, ...rv.items.filter((i) => !keys.has(`${i.kind}:${i.ref}`))].slice(0, 30);
    await rv.save();
    res.json({ ok: true });
  }),
);

export default router;
