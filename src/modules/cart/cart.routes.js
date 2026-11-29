import { Router } from 'express';
import Joi from 'joi';
import { FULFILMENT_TYPES, PURCHASE_MODES } from '../../constants.js';
import { optionalUser } from '../../middlewares/auth.js';
import { objectId, validate } from '../../middlewares/validate.js';
import { asyncHandler } from '../../utils/helpers.js';
import { ApiError } from '../../utils/ApiError.js';
import {
  addLook,
  addProduct,
  buildCartView,
  expressAlternatives,
  findCart,
  getOrCreateCart,
  removeItem,
  swapItem,
  updateItem,
} from '../../services/cart.js';

const router = Router();
router.use(optionalUser);

const owner = (req) => {
  const guestId = req.get('x-cart-id');
  if (!req.user && guestId && !/^[A-Za-z0-9-]{8,64}$/.test(guestId)) throw ApiError.badRequest('Invalid cart id');
  return { userId: req.user?.id, guestId: req.user ? undefined : guestId };
};

const respond = async (req, res, cart, status = 200) =>
  res.status(status).json(await buildCartView(cart, { userId: req.user?.id, paymentMethod: req.query.payment }));

router.get(
  '/',
  asyncHandler(async (req, res) => respond(req, res, await findCart(owner(req)))),
);

router.post(
  '/items',
  validate({
    body: Joi.object({
      productId: objectId().required(),
      variantId: objectId().required(),
      qty: Joi.number().integer().min(1).max(10).default(1),
    }),
  }),
  asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(owner(req));
    await addProduct(cart, req.body);
    await respond(req, res, cart, 201);
  }),
);

router.post(
  '/looks',
  validate({
    body: Joi.object({
      lookSlug: Joi.string().max(120).required(),
      selection: Joi.array()
        .items(
          Joi.object({
            pieceId: objectId().required(),
            productId: objectId().required(),
            variantId: objectId().required(),
          }),
        )
        .min(1)
        .max(8)
        .required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(owner(req));
    await addLook(cart, req.body);
    await respond(req, res, cart, 201);
  }),
);

router.patch(
  '/items/:itemId',
  validate({
    params: Joi.object({ itemId: objectId().required() }),
    body: Joi.object({ qty: Joi.number().integer().min(1).max(10), variantId: objectId() }).min(1),
  }),
  asyncHandler(async (req, res) => {
    const cart = await findCart(owner(req));
    if (!cart) throw ApiError.notFound('Bag not found');
    await updateItem(cart, req.params.itemId, req.body);
    await respond(req, res, cart);
  }),
);

router.post(
  '/items/:itemId/swap',
  validate({
    params: Joi.object({ itemId: objectId().required() }),
    body: Joi.object({ productId: objectId().required(), variantId: objectId() }),
  }),
  asyncHandler(async (req, res) => {
    const cart = await findCart(owner(req));
    if (!cart) throw ApiError.notFound('Bag not found');
    await swapItem(cart, req.params.itemId, req.body);
    await respond(req, res, cart);
  }),
);

router.get(
  '/items/:itemId/express-alternatives',
  validate({ params: Joi.object({ itemId: objectId().required() }) }),
  asyncHandler(async (req, res) => {
    const cart = await findCart(owner(req));
    if (!cart) throw ApiError.notFound('Bag not found');
    res.json({ items: await expressAlternatives(cart, req.params.itemId) });
  }),
);

router.delete(
  '/items/:itemId',
  validate({ params: Joi.object({ itemId: objectId().required() }) }),
  asyncHandler(async (req, res) => {
    const cart = await findCart(owner(req));
    if (!cart) throw ApiError.notFound('Bag not found');
    await removeItem(cart, req.params.itemId);
    await respond(req, res, cart);
  }),
);

router.patch(
  '/',
  validate({
    body: Joi.object({
      fulfilment: Joi.string().valid(...FULFILMENT_TYPES),
      mode: Joi.string().valid(...PURCHASE_MODES),
      pincode: Joi.string().pattern(/^\d{6}$/).allow(null),
      city: Joi.string().trim().max(60),
      couponCode: Joi.string().trim().uppercase().max(30).allow('', null),
    }).min(1),
  }),
  asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(owner(req));
    const { fulfilment, mode, pincode, city, couponCode } = req.body;
    if (fulfilment) cart.fulfilment = fulfilment;
    if (mode) cart.mode = mode;
    if (pincode !== undefined) cart.pincode = pincode || undefined;
    if (city) cart.city = city;
    if (couponCode !== undefined) cart.couponCode = couponCode || undefined;
    await cart.save();
    await respond(req, res, cart);
  }),
);

export default router;
