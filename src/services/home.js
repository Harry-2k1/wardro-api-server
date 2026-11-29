import {
  Banner,
  Brand,
  Category,
  Coupon,
  HomeSection,
  Look,
  Occasion,
  Partner,
  Product,
  Review,
  StyleGuide,
  Trend,
} from '../models/index.js';
import { PRICE_BANDS } from '../constants.js';
import { escapeRegex } from '../utils/helpers.js';
import { BRAND_POPULATE, LOOK_CARD_FIELDS, OCCASION_POPULATE, PRODUCT_CARD_FIELDS } from './projections.js';

const now = () => new Date();
const scheduled = () => ({
  active: true,
  $and: [
    { $or: [{ startsAt: null }, { startsAt: { $lte: now() } }] },
    { $or: [{ endsAt: null }, { endsAt: { $gte: now() } }] },
  ],
});
const genderMatch = (gender) => (gender ? { gender: { $in: ['all', gender] } } : {});

const lookCards = (filter, limit, sort = { isFeatured: -1, popularity: -1 }) =>
  Look.find({ status: 'active', ...filter })
    .select(LOOK_CARD_FIELDS)
    .populate(OCCASION_POPULATE)
    .populate(BRAND_POPULATE)
    .sort(sort)
    .limit(limit)
    .lean();

const productCards = (filter, limit, sort = { popularity: -1 }) =>
  Product.find({ status: 'active', ...filter })
    .select(PRODUCT_CARD_FIELDS)
    .populate(BRAND_POPULATE)
    .sort(sort)
    .limit(limit)
    .lean();

const RAIL_SOURCES = {
  new: { filter: { isNewDrop: true }, sort: { publishedAt: -1 } },
  trending: { filter: { isTrending: true }, sort: { popularity: -1 } },
  bestsellers: { filter: { isBestseller: true }, sort: { popularity: -1 } },
};

const resolvers = {
  async hero(_s, ctx) {
    const banners = await Banner.find({ placement: 'hero', ...scheduled(), ...genderMatch(ctx.gender) })
      .sort({ order: 1 })
      .limit(4)
      .lean();
    return { banners };
  },

  async occasions() {
    return { occasions: await Occasion.find({ active: true }).sort({ order: 1 }).limit(8).lean() };
  },

  async completeLooks(s, ctx) {
    const filter = ctx.gender ? { gender: ctx.gender } : {};
    return { looks: await lookCards({ ...filter, isFeatured: true }, s.config?.limit || 8) };
  },

  async express(s, ctx) {
    const gender = ctx.gender ? { gender: ctx.gender } : {};
    const [look] = await lookCards({ ...gender, isExpress: true }, 1);
    const products = await productCards(
      { isExpressEligible: true, ...(ctx.gender ? { gender: { $in: [ctx.gender, 'unisex'] } } : {}) },
      s.config?.limit || 8,
    );
    return { look: look || null, products };
  },

  async priceBands(s) {
    const images = s.config?.images || {};
    return { bands: PRICE_BANDS.map((b) => ({ ...b, image: images[b.key] || '' })) };
  },

  async occasionStory(s, ctx) {
    const occasion = await Occasion.findOne({ slug: s.config?.occasion, active: true }).lean();
    if (!occasion) return null;
    const filter = { occasion: occasion._id, ...(ctx.gender ? { gender: ctx.gender } : {}) };
    return { occasion, hero: s.config?.image || occasion.image, looks: await lookCards(filter, 6) };
  },

  async categories(s) {
    const [men, women] = await Promise.all(
      ['men', 'women'].map((gender) =>
        Category.find({ gender, parent: null, active: true })
          .sort({ order: 1 })
          .limit(s.config?.limit || 8)
          .lean(),
      ),
    );
    return { men, women };
  },

  async productRail(s, ctx) {
    const source = RAIL_SOURCES[s.config?.source] || RAIL_SOURCES.new;
    const gender = ctx.gender ? { gender: { $in: [ctx.gender, 'unisex'] } } : {};
    return {
      source: s.config?.source || 'new',
      products: await productCards({ ...source.filter, ...gender }, s.config?.limit || 12, source.sort),
    };
  },

  async brands(s) {
    const brands = await Brand.find({ active: true, $or: [{ isFeatured: true }, { newOnWardro: true }] })
      .sort({ isFeatured: -1, followers: -1 })
      .limit(s.config?.limit || 12)
      .lean();
    return { brands };
  },

  async offers(_s, ctx) {
    const [banners, coupons] = await Promise.all([
      Banner.find({ placement: 'offer', ...scheduled(), ...genderMatch(ctx.gender) })
        .sort({ order: 1 })
        .limit(6)
        .lean(),
      Coupon.find({
        active: true,
        showOnSite: true,
        $and: [
          { $or: [{ validFrom: null }, { validFrom: { $lte: now() } }] },
          { $or: [{ validTo: null }, { validTo: { $gte: now() } }] },
        ],
      })
        .select('code description type value maxDiscount minOrder prepaidOnly firstOrderOnly')
        .limit(4)
        .lean(),
    ]);
    return { banners, coupons };
  },

  async trends() {
    return { trends: await Trend.find({ active: true }).sort({ order: 1 }).limit(6).lean() };
  },

  async localStores(s, ctx) {
    const filter = { active: true, verified: true };
    if (ctx.city) filter.city = new RegExp(`^${escapeRegex(ctx.city)}$`, 'i');
    let stores = await Partner.find(filter).limit(s.config?.limit || 8).lean();
    if (!stores.length && ctx.city) stores = await Partner.find({ active: true, verified: true }).limit(8).lean();
    const counts = await Look.aggregate([
      { $match: { status: 'active', partner: { $in: stores.map((p) => p._id) } } },
      { $group: { _id: '$partner', count: { $sum: 1 } } },
    ]);
    const byId = new Map(counts.map((c) => [String(c._id), c.count]));
    return { city: ctx.city || null, stores: stores.map((p) => ({ ...p, lookCount: byId.get(String(p._id)) || 0 })) };
  },

  async realLooks(s) {
    const reviews = await Review.find({ kind: 'look', status: 'approved', featured: true, 'media.0': { $exists: true } })
      .populate({ path: 'look', select: 'title slug pieceCount' })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();
    if (reviews.length >= (s.config?.minReviews || 3)) return { mode: 'ugc', reviews };
    const guides = await StyleGuide.find({ published: true }).sort({ publishedAt: -1 }).limit(4).lean();
    return { mode: 'edit', guides };
  },

  async wardroEdit(s) {
    return {
      guides: await StyleGuide.find({ published: true })
        .select('title slug excerpt cover readMinutes tags')
        .sort({ publishedAt: -1 })
        .limit(s.config?.limit || 6)
        .lean(),
    };
  },

  async recovery(_s, ctx) {
    const gender = ctx.gender ? { gender: { $in: [ctx.gender, 'unisex'] } } : {};
    return { fallback: await productCards({ isBestseller: true, ...gender }, 12) };
  },
};

const STATIC_TYPES = new Set(['buyTry', 'whyWardro', 'trustStrip', 'newsletter']);

export async function composeHome({ city, gender } = {}) {
  const sections = await HomeSection.find({ ...scheduled(), ...genderMatch(gender) })
    .sort({ order: 1 })
    .lean();
  const ctx = { city, gender };

  const resolved = await Promise.all(
    sections.map(async (s) => {
      const data = STATIC_TYPES.has(s.type) ? {} : await resolvers[s.type]?.(s, ctx);
      if (data === null || data === undefined) return null;
      return {
        id: s._id,
        type: s.type,
        title: s.title,
        subtitle: s.subtitle,
        config: s.config || {},
        data,
      };
    }),
  );
  return resolved.filter(Boolean);
}
