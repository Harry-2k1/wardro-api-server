import { Look, Product } from '../models/index.js';
import { computeLookTotals } from '../utils/pricing.js';

export function defaultVariantFor(product, preferredId) {
  if (!product?.variants?.length) return null;
  const preferred = preferredId && product.variants.find((v) => String(v._id) === String(preferredId));
  if (preferred && preferred.stock > 0) return preferred;
  const inStock = product.variants.filter((v) => v.stock > 0);
  const pool = inStock.length ? inStock : product.variants;
  return pool.reduce((min, v) => (v.price < min.price ? v : min), pool[0]);
}

/** Recomputes cached price, badges and filter fields on a look from its current pieces. */
export async function refreshLook(lookOrId) {
  const look = typeof lookOrId === 'object' && lookOrId.pieces ? lookOrId : await Look.findById(lookOrId);
  if (!look) return null;

  const ids = look.pieces.map((p) => p.product);
  const products = await Product.find({ _id: { $in: ids } })
    .select('variants typeLabel isExpressEligible isBuyTryEligible sizes status')
    .lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const selected = [];
  const sizes = new Set();
  let allExpress = true;
  let allBuyTry = true;
  let piecesFrom = Infinity;

  for (const piece of look.pieces) {
    const product = byId.get(String(piece.product));
    if (!product || product.status !== 'active') {
      allExpress = false;
      allBuyTry = false;
      continue;
    }
    const variant = defaultVariantFor(product, piece.defaultVariant);
    if (!variant) continue;
    selected.push({ price: variant.price, mrp: variant.mrp, optional: piece.optional, label: product.typeLabel });
    piecesFrom = Math.min(piecesFrom, variant.price);
    if (!piece.optional) {
      allExpress &&= product.isExpressEligible;
      allBuyTry &&= product.isBuyTryEligible;
    }
    if (['top', 'dress'].includes(piece.slot)) product.sizes.forEach((s) => sizes.add(s));
  }

  const totals = computeLookTotals(selected, {
    bundleDiscountPct: look.bundleDiscountPct,
    requiredCount: look.pieces.filter((p) => !p.optional).length,
  });

  look.priceCached = totals.total;
  look.mrpCached = totals.mrpTotal;
  look.discountPct = totals.discountPct;
  look.piecesFrom = Number.isFinite(piecesFrom) ? piecesFrom : 0;
  look.pieceCount = look.pieces.length;
  look.pieceSummary = selected
    .map((s) => s.label)
    .filter(Boolean)
    .join(' · ');
  look.isExpress = allExpress;
  look.isBuyTryEligible = allBuyTry;
  look.sizes = [...sizes];
  look.productIds = [
    ...new Set(look.pieces.flatMap((p) => [String(p.product), ...p.alternatives.map((a) => String(a.product))])),
  ];
  await look.save();
  return look;
}

export async function refreshLooksForProduct(productId) {
  const looks = await Look.find({ productIds: productId });
  for (const look of looks) await refreshLook(look);
  return looks.length;
}
