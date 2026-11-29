import mongoose from 'mongoose';
import { Brand, Category, Look, Occasion, Partner, Product, Trend } from '../models/index.js';
import { escapeRegex, paginated, parsePagination, toList } from '../utils/helpers.js';
import { BRAND_POPULATE, LOOK_CARD_FIELDS, OCCASION_POPULATE, PRODUCT_CARD_FIELDS } from './projections.js';

const truthy = (v) => v === true || v === 'true' || v === '1' || v === 1;
const ids = (docs) => docs.map((d) => d._id);

async function slugsToIds(Model, slugs, extra = {}) {
  const list = toList(slugs);
  if (!list.length) return null;
  const valid = list.filter((s) => mongoose.isValidObjectId(s));
  const docs = await Model.find({ ...extra, $or: [{ slug: { $in: list } }, { _id: { $in: valid } }] })
    .select('_id')
    .lean();
  return ids(docs);
}

async function categoryIds(slugs, gender) {
  const list = toList(slugs);
  if (!list.length) return null;
  const filter = { slug: { $in: list } };
  if (gender && gender !== 'unisex') filter.gender = { $in: [gender, 'unisex'] };
  const roots = await Category.find(filter).select('_id').lean();
  const children = await Category.find({ parent: { $in: ids(roots) } })
    .select('_id')
    .lean();
  return [...ids(roots), ...ids(children)];
}

const PRODUCT_SORTS = {
  recommended: { isBestseller: -1, popularity: -1, publishedAt: -1 },
  new: { publishedAt: -1 },
  popular: { popularity: -1 },
  rating: { 'rating.avg': -1, 'rating.count': -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  discount: { discountPct: -1 },
};

export async function buildProductFilter(q) {
  const base = { status: 'active' };
  if (q.gender) base.gender = { $in: [q.gender, 'unisex'] };
  if (q.slot) base.slot = { $in: toList(q.slot) };

  const [cats, occasions, trends, brands, partners] = await Promise.all([
    categoryIds(q.category, q.gender),
    slugsToIds(Occasion, q.occasion),
    slugsToIds(Trend, q.trend),
    slugsToIds(Brand, q.brand),
    slugsToIds(Partner, q.store),
  ]);
  if (cats) base.category = { $in: cats };
  if (occasions) base.occasions = { $in: occasions };
  if (trends) base.trends = { $in: trends };
  if (partners) base.partner = { $in: partners };
  if (q.tag === 'new') base.isNewDrop = true;
  if (q.tag === 'bestseller') base.isBestseller = true;
  if (q.tag === 'trending') base.isTrending = true;
  if (q.ids) base._id = { $in: toList(q.ids).filter((id) => mongoose.isValidObjectId(id)) };
  if (q.exclude) base._id = { ...(base._id || {}), $nin: toList(q.exclude).filter(mongoose.isValidObjectId) };
  if (q.q) base.$text = { $search: String(q.q).slice(0, 80) };

  // Facets are computed against `base`, refinements narrow the final result.
  const refined = { ...base };
  if (brands) refined.brand = { $in: brands };
  if (q.fit) refined.fit = { $in: toList(q.fit) };
  if (q.style) refined.styles = { $in: toList(q.style) };
  if (q.size) refined.sizes = { $in: toList(q.size) };
  if (q.color) refined['colors.name'] = { $in: toList(q.color).map((c) => new RegExp(`^${escapeRegex(c)}$`, 'i')) };
  if (q.minPrice || q.maxPrice) {
    refined.price = {};
    if (q.minPrice) refined.price.$gte = Number(q.minPrice);
    if (q.maxPrice) refined.price.$lte = Number(q.maxPrice);
  }
  if (truthy(q.express)) refined.isExpressEligible = true;
  if (truthy(q.buyTry)) refined.isBuyTryEligible = true;
  if (truthy(q.inStock)) refined.totalStock = { $gt: 0 };

  return { base, refined };
}

export async function listProducts(q, { withFacets = true } = {}) {
  const pg = parsePagination(q);
  const { base, refined } = await buildProductFilter(q);
  const sort = q.q && !q.sort ? { score: { $meta: 'textScore' } } : PRODUCT_SORTS[q.sort] || PRODUCT_SORTS.recommended;

  let query = Product.find(refined).select(PRODUCT_CARD_FIELDS).populate(BRAND_POPULATE).sort(sort);
  if (q.q) query = query.select({ score: { $meta: 'textScore' } });
  const [items, total, facets] = await Promise.all([
    query.skip(pg.skip).limit(pg.limit).lean(),
    Product.countDocuments(refined),
    withFacets ? productFacets(base) : null,
  ]);
  items.forEach((p) => (p.media = p.media?.slice(0, 2)));
  return { ...paginated(items, total, pg), facets };
}

async function productFacets(match) {
  const [res] = await Product.aggregate([
    { $match: match },
    {
      $facet: {
        brands: [
          { $group: { _id: '$brand', count: { $sum: 1 } } },
          { $lookup: { from: 'brands', localField: '_id', foreignField: '_id', as: 'b' } },
          { $unwind: '$b' },
          { $project: { _id: 0, slug: '$b.slug', name: '$b.name', count: 1 } },
          { $sort: { count: -1 } },
          { $limit: 30 },
        ],
        sizes: [{ $unwind: '$sizes' }, { $group: { _id: '$sizes', count: { $sum: 1 } } }],
        colors: [
          { $unwind: '$colors' },
          { $group: { _id: '$colors.name', hex: { $first: '$colors.hex' }, count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 20 },
        ],
        fits: [{ $match: { fit: { $nin: [null, ''] } } }, { $group: { _id: '$fit', count: { $sum: 1 } } }],
        price: [{ $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } }],
        express: [{ $match: { isExpressEligible: true } }, { $count: 'count' }],
      },
    },
  ]);
  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  const sizeRank = (s) => (sizeOrder.includes(s) ? sizeOrder.indexOf(s) : 100 + Number(s) || 999);
  return {
    brands: res.brands,
    sizes: res.sizes.map((s) => ({ value: s._id, count: s.count })).sort((a, b) => sizeRank(a.value) - sizeRank(b.value)),
    colors: res.colors.map((c) => ({ name: c._id, hex: c.hex, count: c.count })),
    fits: res.fits.map((f) => ({ value: f._id, count: f.count })),
    price: res.price[0] ? { min: res.price[0].min, max: res.price[0].max } : { min: 0, max: 0 },
    expressCount: res.express[0]?.count || 0,
  };
}

const LOOK_SORTS = {
  recommended: { isFeatured: -1, popularity: -1, createdAt: -1 },
  new: { createdAt: -1 },
  popular: { savesCount: -1 },
  price_asc: { priceCached: 1 },
  price_desc: { priceCached: -1 },
};

export async function buildLookFilter(q) {
  const filter = { status: 'active' };
  if (q.gender) filter.gender = q.gender;
  const [occasions, trends, brands, partners] = await Promise.all([
    slugsToIds(Occasion, q.occasion),
    slugsToIds(Trend, q.trend),
    slugsToIds(Brand, q.brand),
    slugsToIds(Partner, q.store),
  ]);
  if (occasions) filter.occasion = { $in: occasions };
  if (trends) filter.trends = { $in: trends };
  if (brands) filter.brand = { $in: brands };
  if (partners) filter.partner = { $in: partners };
  if (q.sub) filter.subOccasion = { $in: toList(q.sub) };
  if (q.style) filter.style = { $in: toList(q.style) };
  if (q.size) filter.sizes = { $in: toList(q.size) };
  if (q.product && mongoose.isValidObjectId(q.product)) filter.productIds = new mongoose.Types.ObjectId(q.product);
  if (q.ids) filter._id = { $in: toList(q.ids).filter((id) => mongoose.isValidObjectId(id)) };
  if (q.exclude) filter._id = { ...(filter._id || {}), $nin: toList(q.exclude).filter(mongoose.isValidObjectId) };
  if (truthy(q.featured)) filter.isFeatured = true;
  if (truthy(q.buyTry)) filter.isBuyTryEligible = true;
  if (q.minPrice || q.maxPrice) {
    filter.priceCached = {};
    if (q.minPrice) filter.priceCached.$gte = Number(q.minPrice);
    if (q.maxPrice) filter.priceCached.$lte = Number(q.maxPrice);
  }
  if (q.q) filter.$text = { $search: String(q.q).slice(0, 80) };
  return filter;
}

export async function listLooks(q) {
  const pg = parsePagination(q, { defaultLimit: 12, maxLimit: 48 });
  const filter = await buildLookFilter(q);
  const withExpress = truthy(q.express) ? { ...filter, isExpress: true } : filter;
  const sort = LOOK_SORTS[q.sort] || LOOK_SORTS.recommended;

  const [items, total, expressCount] = await Promise.all([
    Look.find(withExpress)
      .select(LOOK_CARD_FIELDS)
      .populate(OCCASION_POPULATE)
      .populate(BRAND_POPULATE)
      .sort(sort)
      .skip(pg.skip)
      .limit(pg.limit)
      .lean(),
    Look.countDocuments(withExpress),
    Look.countDocuments({ ...filter, isExpress: true }),
  ]);
  items.forEach((l) => (l.media = l.media?.slice(0, 2)));
  return { ...paginated(items, total, pg), expressCount };
}
