import mongoose from 'mongoose';
import { GENDERS, PIECE_SLOTS } from '../constants.js';
import { baseOptions, mediaSchema, seoSchema } from './shared.js';
import { slugify } from '../utils/helpers.js';

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true, uppercase: true },
    color: { type: String, required: true, trim: true },
    colorHex: { type: String, trim: true, default: '#111111' },
    size: { type: String, required: true, trim: true },
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: true },
);

variantSchema.pre('validate', function checkPrice() {
  if (this.price > this.mrp) this.invalidate('price', 'Selling price cannot exceed MRP');
});

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
    partner: { type: mongoose.Schema.Types.ObjectId, ref: 'Partner' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    gender: { type: String, enum: GENDERS, required: true },
    slot: { type: String, enum: PIECE_SLOTS, required: true },
    typeLabel: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    fit: { type: String, trim: true, lowercase: true },
    specs: [{ label: { type: String, required: true }, value: { type: String, required: true }, _id: false }],
    care: [{ type: String, trim: true }],
    sizeFit: {
      modelInfo: { type: String, default: '' },
      fitNote: { type: String, default: '' },
      chart: { type: mongoose.Schema.Types.Mixed, default: null },
    },
    story: {
      title: { type: String, default: '' },
      image: { type: String, default: '' },
      points: [{ title: String, body: String, _id: false }],
    },
    media: { type: [mediaSchema], default: [] },
    variants: {
      type: [variantSchema],
      validate: [(v) => v.length > 0, 'At least one variant is required'],
    },
    occasions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Occasion' }],
    trends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Trend' }],
    styles: [{ type: String, trim: true, lowercase: true }],
    tags: [{ type: String, trim: true, lowercase: true }],

    isNewDrop: { type: Boolean, default: false },
    isBestseller: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isExpressEligible: { type: Boolean, default: false },
    isBuyTryEligible: { type: Boolean, default: false },
    returnDays: { type: Number, default: 7 },

    rating: { avg: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
    popularity: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft' },
    publishedAt: { type: Date },
    seo: seoSchema,

    // Denormalised from variants for fast filtering and sorting.
    price: { type: Number, default: 0 },
    mrp: { type: Number, default: 0 },
    discountPct: { type: Number, default: 0 },
    sizes: [{ type: String }],
    colors: [{ name: String, hex: String, _id: false }],
    totalStock: { type: Number, default: 0 },
  },
  baseOptions,
);

productSchema.pre('validate', function denormalise() {
  if (!this.slug && this.title) this.slug = slugify(this.title);
  const variants = this.variants || [];
  if (variants.length) {
    const inStock = variants.filter((v) => v.stock > 0);
    const pool = inStock.length ? inStock : variants;
    const cheapest = pool.reduce((min, v) => (v.price < min.price ? v : min), pool[0]);
    this.price = cheapest.price;
    this.mrp = cheapest.mrp;
    this.discountPct = cheapest.mrp > 0 ? Math.round(((cheapest.mrp - cheapest.price) / cheapest.mrp) * 100) : 0;
    this.sizes = [...new Set(inStock.map((v) => v.size))];
    const colors = new Map();
    variants.forEach((v) => colors.set(v.color, v.colorHex));
    this.colors = [...colors].map(([name, hex]) => ({ name, hex }));
    this.totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
  }
  if (this.status === 'active' && !this.publishedAt) this.publishedAt = new Date();
});

productSchema.methods.findVariant = function findVariant(variantId) {
  return this.variants.find((v) => String(v._id) === String(variantId) || v.sku === String(variantId).toUpperCase());
};

productSchema.index({ status: 1, gender: 1, category: 1, price: 1 });
productSchema.index({ status: 1, occasions: 1 });
productSchema.index({ status: 1, trends: 1 });
productSchema.index({ status: 1, brand: 1, publishedAt: -1 });
productSchema.index({ status: 1, isNewDrop: 1, publishedAt: -1 });
productSchema.index({ status: 1, isBestseller: 1, popularity: -1 });
productSchema.index({ 'variants.sku': 1 }, { unique: true });
productSchema.index(
  { title: 'text', typeLabel: 'text', tags: 'text', description: 'text' },
  { weights: { title: 10, typeLabel: 6, tags: 4, description: 1 }, name: 'product_text' },
);

export const Product = mongoose.model('Product', productSchema);
