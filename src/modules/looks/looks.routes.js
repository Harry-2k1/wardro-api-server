import { Router } from 'express';
import Joi from 'joi';
import { Look } from '../../models/index.js';
import { objectId, validate } from '../../middlewares/validate.js';
import { asyncHandler } from '../../utils/helpers.js';
import { listLooks } from '../../services/catalogQuery.js';
import { loadLook, priceSelection } from '../../services/looks.js';
import { LOOK_CARD_FIELDS } from '../../services/projections.js';
import { computeLookTotals } from '../../utils/pricing.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await listLooks(req.query));
  }),
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const look = await loadLook(req.params.slug);
    const defaults = look.pieces
      .map((p) => {
        const variant = p.product?.variants?.find((v) => String(v._id) === String(p.defaultVariant));
        return variant && { price: variant.price, mrp: variant.mrp, optional: p.optional };
      })
      .filter(Boolean);
    const totals = computeLookTotals(defaults, {
      bundleDiscountPct: look.bundleDiscountPct,
      requiredCount: look.pieces.filter((p) => !p.optional).length,
    });

    // "Style it another way": curated variations first, then looks sharing a piece.
    let anotherWay = look.variations.map((v) => ({ ...v.look, variationLabel: v.label }));
    if (anotherWay.length < 3) {
      const extra = await Look.find({
        status: 'active',
        _id: { $ne: look._id, $nin: anotherWay.map((l) => l._id) },
        productIds: { $in: look.pieces.map((p) => p.product._id) },
      })
        .select(LOOK_CARD_FIELDS)
        .limit(3 - anotherWay.length)
        .lean();
      anotherWay = anotherWay.concat(extra);
    }

    Look.updateOne({ _id: look._id }, { $inc: { popularity: 1 } }).catch(() => {});
    res.json({ look, totals, anotherWay });
  }),
);

router.post(
  '/:slug/price',
  validate({
    body: Joi.object({
      selection: Joi.array()
        .items(
          Joi.object({
            pieceId: objectId().required(),
            productId: objectId().required(),
            variantId: objectId().allow(null),
          }),
        )
        .max(8)
        .required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const look = await loadLook(req.params.slug);
    const { lines, totals } = priceSelection(look, req.body.selection);
    res.json({
      totals,
      lines: lines.map((l) => ({
        pieceId: l.pieceId,
        productId: l.product._id,
        variantId: l.variant._id,
        price: l.price,
        mrp: l.mrp,
      })),
    });
  }),
);

export default router;
