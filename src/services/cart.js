import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Cart, Coupon, Look, Order, Product } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { computeCartTotals, deliveryFee, evaluateCoupon } from '../utils/pricing.js';
import { getServiceability } from './serviceability.js';
import { defaultVariantFor } from './lookDenormalise.js';
import { loadLook, priceSelection } from './looks.js';
import { PRODUCT_CARD_FIELDS } from './projections.js';

const GUEST_TTL_MS = 30 * 86_400_000;
const MAX_LINES = 40;

export async function findCart({ userId, guestId }) {
  if (userId) return Cart.findOne({ user: userId });
  if (guestId) return Cart.findOne({ guestId });
  return null;
}

export async function getOrCreateCart({ userId, guestId }) {
  const existing = await findCart({ userId, guestId });
  if (existing) return existing;
  if (!userId && !guestId) throw ApiError.badRequest('Missing cart identifier');
  return Cart.create(
    userId ? { user: userId } : { guestId, expiresAt: new Date(Date.now() + GUEST_TTL_MS) },
  );
}

export async function mergeGuestCart(guestId, userId) {
  const guest = await Cart.findOne({ guestId });
  if (!guest || !guest.items.length) return;
  const cart = await getOrCreateCart({ userId });
  for (const item of guest.items) {
    const same = cart.items.find(
      (i) => String(i.variantId) === String(item.variantId) && (i.lookGroupId || null) === (item.lookGroupId || null),
    );
    if (same) same.qty = Math.min(10, same.qty + item.qty);
    else if (cart.items.length < MAX_LINES) cart.items.push(item.toObject());
  }
  if (!cart.pincode && guest.pincode) cart.pincode = guest.pincode;
  if (!cart.city && guest.city) cart.city = guest.city;
  await cart.save();
  await guest.deleteOne();
}

async function loadProduct(productId) {
  if (!mongoose.isValidObjectId(productId)) throw ApiError.badRequest('Invalid product');
  const product = await Product.findOne({ _id: productId, status: 'active' });
  if (!product) throw ApiError.notFound('Product not available');
  return product;
}

export async function addProduct(cart, { productId, variantId, qty = 1 }) {
  const product = await loadProduct(productId);
  const variant = product.findVariant(variantId);
  if (!variant) throw ApiError.badRequest('Please select a size');
  const existing = cart.items.find((i) => String(i.variantId) === String(variant._id) && !i.lookGroupId);
  const nextQty = (existing?.qty || 0) + qty;
  if (variant.stock < nextQty) throw ApiError.conflict(variant.stock ? `Only ${variant.stock} left` : 'Sold out');
  if (existing) existing.qty = Math.min(10, nextQty);
  else {
    if (cart.items.length >= MAX_LINES) throw ApiError.badRequest('Your bag is full');
    cart.items.push({ product: product._id, variantId: variant._id, qty, slot: product.slot });
  }
  await cart.save();
}

export async function addLook(cart, { lookSlug, selection }) {
  const look = await loadLook(lookSlug);
  const { lines } = priceSelection(look, selection);
  if (!lines.length) throw ApiError.badRequest('Select at least one piece');
  if (cart.items.length + lines.length > MAX_LINES) throw ApiError.badRequest('Your bag is full');
  const lookGroupId = crypto.randomUUID();
  for (const line of lines) {
    cart.items.push({
      product: line.product._id,
      variantId: line.variant._id,
      qty: 1,
      look: look._id,
      lookGroupId,
      slot: line.slot,
    });
  }
  await cart.save();
  return lookGroupId;
}

export async function updateItem(cart, itemId, { qty, variantId }) {
  const item = cart.items.id(itemId);
  if (!item) throw ApiError.notFound('Item not in bag');
  const product = await loadProduct(item.product);
  const variant = product.findVariant(variantId || item.variantId);
  if (!variant) throw ApiError.badRequest('Size unavailable');
  const nextQty = qty ?? item.qty;
  if (variant.stock < nextQty) throw ApiError.conflict(variant.stock ? `Only ${variant.stock} left` : 'Sold out');
  item.variantId = variant._id;
  item.qty = nextQty;
  await cart.save();
}

export async function swapItem(cart, itemId, { productId, variantId }) {
  const item = cart.items.id(itemId);
  if (!item) throw ApiError.notFound('Item not in bag');
  const product = await loadProduct(productId);
  const variant = variantId ? product.findVariant(variantId) : defaultVariantFor(product);
  if (!variant || variant.stock < item.qty) throw ApiError.conflict('Selected option is unavailable');
  item.product = product._id;
  item.variantId = variant._id;
  await cart.save();
}

export async function removeItem(cart, itemId) {
  const item = cart.items.id(itemId);
  if (!item) throw ApiError.notFound('Item not in bag');
  item.deleteOne();
  await cart.save();
}

/** Builds the priced, validated bag the client renders, including contextual upsell hints. */
export async function buildCartView(cart, { userId, paymentMethod = 'razorpay' } = {}) {
  const empty = !cart || !cart.items.length;
  const service = await getServiceability({ pincode: cart?.pincode, city: cart?.city });
  if (empty) {
    return {
      id: cart?._id || null,
      items: [],
      groups: [],
      pricing: computeCartTotals({ lines: [] }),
      hints: [],
      fulfilment: 'standard',
      mode: 'buy',
      pincode: cart?.pincode || null,
      city: cart?.city || null,
      serviceability: service,
      coupon: null,
      canCheckout: false,
    };
  }

  const productIds = [...new Set(cart.items.map((i) => String(i.product)))];
  const lookIds = [...new Set(cart.items.filter((i) => i.look).map((i) => String(i.look)))];
  const [products, looks] = await Promise.all([
    Product.find({ _id: { $in: productIds } })
      .select(`${PRODUCT_CARD_FIELDS} variants status category returnDays`)
      .populate('brand', 'name slug')
      .lean(),
    Look.find({ _id: { $in: lookIds } })
      .select('title slug media pieces bundleDiscountPct finishingTouches')
      .populate({ path: 'pieces.product', select: PRODUCT_CARD_FIELDS })
      .populate({ path: 'finishingTouches', select: PRODUCT_CARD_FIELDS, match: { status: 'active' } })
      .lean(),
  ]);
  const productById = new Map(products.map((p) => [String(p._id), p]));
  const lookById = new Map(looks.map((l) => [String(l._id), l]));

  const items = cart.items.map((item) => {
    const product = productById.get(String(item.product));
    const variant = product?.variants.find((v) => String(v._id) === String(item.variantId));
    let issue = null;
    if (!product || product.status !== 'active') issue = 'This item is no longer available';
    else if (!variant) issue = 'Selected size is unavailable';
    else if (variant.stock === 0) issue = 'Sold out';
    else if (variant.stock < item.qty) issue = `Only ${variant.stock} left — reduce quantity`;

    return {
      id: item._id,
      qty: item.qty,
      slot: item.slot,
      lookGroupId: item.lookGroupId || null,
      look: item.look ? String(item.look) : null,
      product: product && {
        _id: product._id,
        title: product.title,
        slug: product.slug,
        brand: product.brand,
        typeLabel: product.typeLabel,
        image: product.media?.[0]?.url || '',
        isExpressEligible: product.isExpressEligible,
        isBuyTryEligible: product.isBuyTryEligible,
        returnDays: product.returnDays,
        sizes: product.variants
          .filter((v) => v.color === variant?.color)
          .map((v) => ({ variantId: v._id, size: v.size, stock: v.stock })),
      },
      variant: variant && { _id: variant._id, sku: variant.sku, color: variant.color, size: variant.size },
      price: variant?.price || 0,
      mrp: variant?.mrp || 0,
      issue,
      lowStock: variant && variant.stock > 0 && variant.stock <= 3 ? variant.stock : null,
      available: !issue,
    };
  });

  const purchasable = items.filter((i) => !i.issue);
  const lines = purchasable.map((i) => ({ price: i.price, mrp: i.mrp, qty: i.qty }));
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);

  // Look groups: bundle discount while complete, "complete your look" nudge while not.
  const hints = [];
  const groups = [];
  let lookDiscount = 0;
  const byGroup = new Map();
  purchasable.filter((i) => i.lookGroupId).forEach((i) => {
    if (!byGroup.has(i.lookGroupId)) byGroup.set(i.lookGroupId, []);
    byGroup.get(i.lookGroupId).push(i);
  });

  for (const [groupId, groupItems] of byGroup) {
    const look = lookById.get(groupItems[0].look);
    if (!look) continue;
    const required = look.pieces.filter((p) => !p.optional);
    const presentSlots = new Set(groupItems.map((i) => i.slot));
    const missing = required.filter((p) => !presentSlots.has(p.slot));
    const complete = missing.length === 0;
    const groupSubtotal = groupItems.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = complete && look.bundleDiscountPct ? Math.round((groupSubtotal * look.bundleDiscountPct) / 100) : 0;
    lookDiscount += discount;

    groups.push({
      id: groupId,
      look: { _id: look._id, title: look.title, slug: look.slug, image: look.media?.[0]?.url || '' },
      itemIds: groupItems.map((i) => i.id),
      pieceCount: required.length,
      presentCount: required.length - missing.length,
      complete,
      discount,
    });

    if (!complete) {
      hints.push({
        type: 'completeLook',
        groupId,
        lookSlug: look.slug,
        message: `${required.length - missing.length} of ${required.length} pieces — complete your look`,
        missing: missing.map((p) => ({ pieceId: p._id, slot: p.slot, label: p.label, product: p.product })),
      });
    } else if (look.finishingTouches?.length) {
      const from = Math.min(...look.finishingTouches.map((p) => p.price));
      hints.push({
        type: 'finishingTouches',
        groupId,
        message: `Finishing touches from ₹${from}`,
        products: look.finishingTouches.slice(0, 4),
      });
    }
  }

  // Fulfilment and Buy & Try eligibility.
  const allExpress = purchasable.every((i) => i.product.isExpressEligible);
  const allBuyTry = purchasable.every((i) => i.product.isBuyTryEligible);
  const expressAvailable = service.tiers.express.enabled && allExpress;
  let fulfilment = cart.fulfilment;
  if (fulfilment === 'express' && !expressAvailable) fulfilment = service.tiers.today.enabled ? 'today' : 'standard';
  if (fulfilment === 'today' && !service.tiers.today.enabled) fulfilment = 'standard';
  const buyTryAvailable = service.buyTryEnabled && allBuyTry;
  const mode = cart.mode === 'buyTry' && buyTryAvailable ? 'buyTry' : 'buy';

  const fee = deliveryFee({
    fulfilment,
    subtotal: subtotal - lookDiscount,
    tiers: service.tiers,
    freeThreshold: env.FREE_DELIVERY_THRESHOLD,
    standardFee: env.STANDARD_DELIVERY_FEE,
  });

  // Coupon.
  let couponResult = null;
  if (cart.couponCode) {
    const coupon = await Coupon.findOne({ code: cart.couponCode });
    const [orders, userUses] = userId
      ? await Promise.all([
          Order.countDocuments({ user: userId, status: { $nin: ['cancelled', 'payment_failed', 'pending_payment'] } }),
          Order.countDocuments({ user: userId, 'coupon.code': cart.couponCode, status: { $nin: ['cancelled', 'payment_failed'] } }),
        ])
      : [0, 0];
    const evalRes = evaluateCoupon(coupon, {
      subtotal: subtotal - lookDiscount,
      paymentMethod,
      isFirstOrder: orders === 0,
      userUses,
    });
    couponResult = { code: cart.couponCode, ...evalRes, description: coupon?.description || '' };
  }

  const pricing = computeCartTotals({
    lines,
    lookDiscount,
    couponDiscount: couponResult?.valid ? couponResult.discount : 0,
    fee,
  });

  if (fulfilment === 'standard' && fee > 0) {
    const gap = env.FREE_DELIVERY_THRESHOLD - (subtotal - lookDiscount);
    if (gap > 0) hints.push({ type: 'freeDelivery', amount: gap, message: `You're ₹${gap} away from free delivery` });
  }
  if (fulfilment !== 'express' && service.tiers.express.enabled) {
    const notExpress = purchasable.filter((i) => !i.product.isExpressEligible);
    hints.push(
      notExpress.length
        ? {
            type: 'expressSwap',
            message: 'Want everything today? Swap to an Express option',
            itemIds: notExpress.map((i) => i.id),
          }
        : { type: 'expressUpgrade', message: `Want it sooner? Get everything in ${service.tiers.express.eta}` },
    );
  }

  return {
    id: cart._id,
    items,
    groups,
    pricing,
    hints,
    fulfilment,
    mode,
    pincode: cart.pincode || null,
    city: cart.city || null,
    serviceability: service,
    eligibility: { express: expressAvailable, buyTry: buyTryAvailable },
    coupon: couponResult,
    canCheckout: purchasable.length > 0 && items.every((i) => i.available),
  };
}

export async function expressAlternatives(cart, itemId) {
  const item = cart.items.id(itemId);
  if (!item) throw ApiError.notFound('Item not in bag');
  const product = await Product.findById(item.product).select('category gender price slot').lean();
  if (!product) return [];
  return Product.find({
    status: 'active',
    isExpressEligible: true,
    _id: { $ne: product._id },
    gender: { $in: [product.gender, 'unisex'] },
    $or: [{ category: product.category }, { slot: product.slot }],
    totalStock: { $gt: 0 },
  })
    .select(`${PRODUCT_CARD_FIELDS} variants`)
    .populate('brand', 'name slug')
    .sort({ popularity: -1 })
    .limit(8)
    .lean();
}
