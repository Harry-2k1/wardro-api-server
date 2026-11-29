import mongoose from 'mongoose';
import { Look } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { computeLookTotals } from '../utils/pricing.js';
import { defaultVariantFor } from './lookDenormalise.js';
import { LOOK_CARD_FIELDS, PRODUCT_CARD_FIELDS } from './projections.js';

const PIECE_PRODUCT_FIELDS = `${PRODUCT_CARD_FIELDS} variants partner fit status`;

const pieceProductPopulate = (path) => ({
  path,
  select: PIECE_PRODUCT_FIELDS,
  populate: [
    { path: 'brand', select: 'name slug logo' },
    { path: 'partner', select: 'name slug city verified' },
  ],
});

export async function loadLook(slugOrId, { activeOnly = true } = {}) {
  const filter = mongoose.isValidObjectId(slugOrId) ? { _id: slugOrId } : { slug: slugOrId };
  if (activeOnly) filter.status = 'active';
  const look = await Look.findOne(filter)
    .populate(pieceProductPopulate('pieces.product'))
    .populate(pieceProductPopulate('pieces.alternatives.product'))
    .populate({
      path: 'finishingTouches',
      select: `${PRODUCT_CARD_FIELDS} status`,
      populate: { path: 'brand', select: 'name slug' },
    })
    .populate({ path: 'variations.look', select: `${LOOK_CARD_FIELDS} status` })
    .populate({ path: 'occasion', select: 'name slug' })
    .populate({ path: 'brand', select: 'name slug logo' })
    .populate({ path: 'trends', select: 'name slug' })
    .lean();
  if (!look) throw ApiError.notFound('Look not found');

  // Drop alternatives and finishing touches that are no longer sellable.
  for (const piece of look.pieces) {
    piece.alternatives = piece.alternatives.filter((a) => a.product && a.product.status !== 'archived');
    const variant = defaultVariantFor(piece.product, piece.defaultVariant);
    piece.defaultVariant = variant?._id || null;
  }
  look.finishingTouches = (look.finishingTouches || []).filter((p) => p && p.status === 'active');
  look.variations = (look.variations || []).filter((v) => v.look && v.look.status !== 'archived');
  return look;
}

/**
 * Validates and prices a customer's configuration of a look.
 * selection: [{ pieceId, productId, variantId }] - pieces omitted from the list are treated as removed.
 */
export function priceSelection(look, selection) {
  const lines = [];
  const seen = new Set();

  for (const choice of selection) {
    const piece = look.pieces.find((p) => String(p._id) === String(choice.pieceId));
    if (!piece) throw ApiError.badRequest('Unknown look piece');
    if (seen.has(String(piece._id))) throw ApiError.badRequest('Duplicate look piece');
    seen.add(String(piece._id));

    const candidates = [piece.product, ...piece.alternatives.map((a) => a.product)].filter(Boolean);
    const product = candidates.find((p) => String(p._id) === String(choice.productId));
    if (!product) throw ApiError.badRequest('That product cannot be used for this piece');
    if (product.status !== 'active') throw ApiError.badRequest(`${product.title} is no longer available`);

    const variant = choice.variantId
      ? product.variants.find((v) => String(v._id) === String(choice.variantId))
      : defaultVariantFor(product);
    if (!variant) throw ApiError.badRequest('Selected size is unavailable');
    if (variant.stock < 1) throw ApiError.conflict(`${product.title} (${variant.size}) is sold out`);

    lines.push({
      pieceId: piece._id,
      slot: piece.slot,
      optional: piece.optional,
      product,
      variant,
      price: variant.price,
      mrp: variant.mrp,
    });
  }

  const totals = computeLookTotals(lines, {
    bundleDiscountPct: look.bundleDiscountPct,
    requiredCount: look.pieces.filter((p) => !p.optional).length,
  });
  return { lines, totals };
}
