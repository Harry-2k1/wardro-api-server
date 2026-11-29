import mongoose from 'mongoose';
import { ALT_TAGS, LOOK_GENDERS, PIECE_SLOTS } from '../constants.js';
import { baseOptions, mediaSchema, seoSchema } from './shared.js';
import { slugify } from '../utils/helpers.js';

const alternativeSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    tags: [{ type: String, enum: ALT_TAGS }],
  },
  { _id: false },
);

const pieceSchema = new mongoose.Schema(
  {
    slot: { type: String, enum: PIECE_SLOTS, required: true },
    label: { type: String, trim: true, required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    defaultVariant: { type: mongoose.Schema.Types.ObjectId },
    optional: { type: Boolean, default: false },
    alternatives: { type: [alternativeSchema], default: [] },
  },
  { _id: true },
);

const lookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    gender: { type: String, enum: LOOK_GENDERS, required: true },
    occasion: { type: mongoose.Schema.Types.ObjectId, ref: 'Occasion', required: true },
    subOccasion: { type: String, trim: true, lowercase: true, default: '' },
    style: { type: String, trim: true, lowercase: true, default: 'casual' },
    styleLabel: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    whyItWorks: {
      title: { type: String, default: '' },
      body: { type: String, default: '' },
    },
    media: { type: [mediaSchema], default: [] },
    pieces: {
      type: [pieceSchema],
      validate: [(v) => v.length >= 2, 'A look needs at least two pieces'],
    },
    finishingTouches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    variations: [
      {
        label: { type: String, required: true },
        look: { type: mongoose.Schema.Types.ObjectId, ref: 'Look', required: true },
        _id: false,
      },
    ],
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand' },
    partner: { type: mongoose.Schema.Types.ObjectId, ref: 'Partner' },
    trends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Trend' }],
    tags: [{ type: String, trim: true, lowercase: true }],
    bundleDiscountPct: { type: Number, min: 0, max: 50, default: 0 },
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft' },
    savesCount: { type: Number, default: 0 },
    rating: { avg: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
    popularity: { type: Number, default: 0 },
    seo: seoSchema,

    // Denormalised by services/lookDenormalise.js whenever the look or a piece changes.
    priceCached: { type: Number, default: 0 },
    mrpCached: { type: Number, default: 0 },
    discountPct: { type: Number, default: 0 },
    piecesFrom: { type: Number, default: 0 },
    pieceCount: { type: Number, default: 0 },
    pieceSummary: { type: String, default: '' },
    isExpress: { type: Boolean, default: false },
    isBuyTryEligible: { type: Boolean, default: false },
    sizes: [{ type: String }],
    productIds: [{ type: mongoose.Schema.Types.ObjectId }],
  },
  baseOptions,
);

lookSchema.pre('validate', function setSlug() {
  if (!this.slug && this.title) this.slug = slugify(this.title);
});

lookSchema.index({ status: 1, gender: 1, occasion: 1, priceCached: 1 });
lookSchema.index({ status: 1, isFeatured: -1, popularity: -1 });
lookSchema.index({ status: 1, productIds: 1 });
lookSchema.index({ status: 1, trends: 1 });
lookSchema.index({ status: 1, brand: 1 });
lookSchema.index(
  { title: 'text', tags: 'text', description: 'text', subOccasion: 'text' },
  { weights: { title: 10, tags: 5, subOccasion: 5, description: 1 }, name: 'look_text' },
);

export const Look = mongoose.model('Look', lookSchema);
