import mongoose from 'mongoose';
import { GENDERS } from '../constants.js';
import { baseOptions, mediaSchema, seoSchema } from './shared.js';
import { slugify } from '../utils/helpers.js';

function withSlug(schema, from = 'name') {
  schema.pre('validate', function setSlug() {
    if (!this.slug && this[from]) this.slug = slugify(this[from]);
  });
}

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, trim: true, default: '' },
    story: { type: String, trim: true, default: '' },
    logo: { type: String, default: '' },
    hero: mediaSchema,
    city: { type: String, trim: true },
    genders: [{ type: String, enum: GENDERS }],
    isFeatured: { type: Boolean, default: false },
    newOnWardro: { type: Boolean, default: false },
    followers: { type: Number, default: 0 },
    rating: { avg: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
    active: { type: Boolean, default: true },
    seo: seoSchema,
  },
  baseOptions,
);
withSlug(brandSchema);
brandSchema.index({ name: 'text', tagline: 'text' });
brandSchema.index({ active: 1, isFeatured: -1 });

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    gender: { type: String, enum: GENDERS, required: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    image: { type: String, default: '' },
    slot: { type: String, default: 'top' },
    order: { type: Number, default: 0 },
    isTrending: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    seo: seoSchema,
  },
  baseOptions,
);
withSlug(categorySchema);
categorySchema.index({ gender: 1, slug: 1 }, { unique: true });
categorySchema.index({ name: 'text' });

const occasionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, trim: true, default: '' },
    image: { type: String, default: '' },
    imageWomen: { type: String, default: '' },
    subOccasions: [{ name: String, slug: String, priceHint: String, image: String, _id: false }],
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    seo: seoSchema,
  },
  baseOptions,
);
withSlug(occasionSchema);
occasionSchema.index({ name: 'text' });

const trendSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, default: '' },
    image: { type: String, default: '' },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  baseOptions,
);
withSlug(trendSchema);

const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    style: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    city: { type: String, required: true, trim: true },
    address: { type: String, trim: true, default: '' },
    pincode: { type: String, trim: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    image: { type: String, default: '' },
    brands: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Brand' }],
    verified: { type: Boolean, default: false },
    expressEnabled: { type: Boolean, default: false },
    availableToday: { type: Boolean, default: false },
    contactPhone: { type: String, trim: true, select: false },
    active: { type: Boolean, default: true },
  },
  baseOptions,
);
withSlug(partnerSchema);
partnerSchema.index({ location: '2dsphere' });
partnerSchema.index({ city: 1, active: 1 });

const tierSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    label: { type: String },
    eta: { type: String },
    fee: { type: Number, default: 0 },
  },
  { _id: false },
);

const serviceZoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    pincodes: [{ type: String, trim: true }],
    tiers: {
      express: { type: tierSchema, default: () => ({ enabled: false, label: '60–90 MIN', eta: '60–90 min', fee: 39 }) },
      today: { type: tierSchema, default: () => ({ enabled: false, label: 'TODAY', eta: 'By 8 PM', fee: 19 }) },
      standard: { type: tierSchema, default: () => ({ enabled: true, label: 'STANDARD', eta: '2–4 days', fee: 0 }) },
    },
    buyTryEnabled: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  baseOptions,
);
serviceZoneSchema.index({ pincodes: 1 });
serviceZoneSchema.index({ city: 1 });

export const Brand = mongoose.model('Brand', brandSchema);
export const Category = mongoose.model('Category', categorySchema);
export const Occasion = mongoose.model('Occasion', occasionSchema);
export const Trend = mongoose.model('Trend', trendSchema);
export const Partner = mongoose.model('Partner', partnerSchema);
export const ServiceZone = mongoose.model('ServiceZone', serviceZoneSchema);
