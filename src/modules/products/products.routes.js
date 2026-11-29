import { Router } from 'express';
import mongoose from 'mongoose';
import { Coupon, Look, Product } from '../../models/index.js';
import { asyncHandler } from '../../utils/helpers.js';
import { ApiError } from '../../utils/ApiError.js';
import { listProducts } from '../../services/catalogQuery.js';
import { LOOK_CARD_FIELDS, PRODUCT_CARD_FIELDS } from '../../services/projections.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await listProducts(req.query, { withFacets: req.query.facets !== 'false' }));
  }),
);

async function findActive(slugOrId) {
  const filter = mongoose.isValidObjectId(slugOrId) ? { _id: slugOrId } : { slug: slugOrId };
  return Product.findOne({ ...filter, status: 'active' });
}

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, status: 'active' })
      .populate('brand', 'name slug logo tagline')
      .populate('partner', 'name slug city verified expressEnabled')
      .populate('category', 'name slug gender')
      .populate('occasions', 'name slug')
      .populate('trends', 'name slug')
      .lean();
    if (!product) throw ApiError.notFound('Product not found');

    const [looks, offer] = await Promise.all([
      Look.find({ status: 'active', 'pieces.product': product._id })
        .select(LOOK_CARD_FIELDS)
        .populate('occasion', 'name slug')
        .sort({ isFeatured: -1, popularity: -1 })
        .limit(3)
        .lean(),
      Coupon.findOne({
        active: true,
        showOnSite: true,
        minOrder: { $lte: product.price },
        $and: [
          { $or: [{ validFrom: null }, { validFrom: { $lte: new Date() } }] },
          { $or: [{ validTo: null }, { validTo: { $gte: new Date() } }] },
        ],
      })
        .sort({ value: -1 })
        .select('code description type value maxDiscount minOrder prepaidOnly')
        .lean(),
    ]);

    let offerPrice = null;
    if (offer) {
      let discount = offer.type === 'percent' ? Math.round((product.price * offer.value) / 100) : offer.value;
      if (offer.maxDiscount) discount = Math.min(discount, offer.maxDiscount);
      offerPrice = Math.max(0, product.price - discount);
    }

    Product.updateOne({ _id: product._id }, { $inc: { popularity: 1 } }).catch(() => {});
    res.json({ product, looks, offer: offer ? { ...offer, offerPrice } : null });
  }),
);

const PAIRING_SLOTS = {
  bottoms: ['bottom'],
  layers: ['layer'],
  footwear: ['footwear'],
  accessories: ['accessory'],
  tops: ['top'],
};

router.get(
  '/:slug/pairings',
  asyncHandler(async (req, res) => {
    const product = await findActive(req.params.slug);
    if (!product) throw ApiError.notFound('Product not found');
    const tab = PAIRING_SLOTS[req.query.tab] ? req.query.tab : 'bottoms';
    const slots = PAIRING_SLOTS[tab].filter((s) => s !== product.slot);

    const filter = {
      status: 'active',
      _id: { $ne: product._id },
      slot: { $in: slots },
      gender: { $in: [product.gender, 'unisex'] },
    };
    let items = await Product.find({ ...filter, occasions: { $in: product.occasions } })
      .select(PRODUCT_CARD_FIELDS)
      .populate('brand', 'name slug')
      .sort({ popularity: -1 })
      .limit(10)
      .lean();
    if (items.length < 4) {
      items = await Product.find(filter)
        .select(PRODUCT_CARD_FIELDS)
        .populate('brand', 'name slug')
        .sort({ popularity: -1 })
        .limit(10)
        .lean();
    }
    res.json({ tab, items });
  }),
);

export default router;
