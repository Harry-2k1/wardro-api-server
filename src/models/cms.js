import mongoose from 'mongoose';
import { BANNER_PLACEMENTS, HOME_SECTION_TYPES } from '../constants.js';
import { baseOptions, seoSchema } from './shared.js';
import { slugify } from '../utils/helpers.js';

const scheduleFields = {
  active: { type: Boolean, default: true },
  startsAt: { type: Date },
  endsAt: { type: Date },
};

const homeSectionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: HOME_SECTION_TYPES, required: true },
    title: { type: String, trim: true, default: '' },
    subtitle: { type: String, trim: true, default: '' },
    gender: { type: String, enum: ['all', 'men', 'women'], default: 'all' },
    order: { type: Number, default: 0 },
    config: { type: mongoose.Schema.Types.Mixed, default: {} },
    ...scheduleFields,
  },
  { ...baseOptions, minimize: false },
);
homeSectionSchema.index({ active: 1, order: 1 });

const bannerSchema = new mongoose.Schema(
  {
    placement: { type: String, enum: BANNER_PLACEMENTS, default: 'hero' },
    eyebrow: { type: String, trim: true, default: '' },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    ctaLabel: { type: String, trim: true, default: 'SHOP NOW' },
    ctaHref: { type: String, trim: true, default: '/' },
    badge: { type: String, trim: true, default: '' },
    image: { type: String, required: true },
    imageMobile: { type: String, default: '' },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    gender: { type: String, enum: ['all', 'men', 'women'], default: 'all' },
    order: { type: Number, default: 0 },
    ...scheduleFields,
  },
  baseOptions,
);
bannerSchema.index({ placement: 1, active: 1, order: 1 });

const styleGuideSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, trim: true, default: '' },
    cover: { type: String, default: '' },
    body: { type: String, default: '' },
    tags: [{ type: String, trim: true, lowercase: true }],
    readMinutes: { type: Number, default: 3 },
    relatedLooks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Look' }],
    relatedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    published: { type: Boolean, default: false },
    publishedAt: { type: Date },
    seo: seoSchema,
  },
  baseOptions,
);
styleGuideSchema.pre('validate', function setSlug() {
  if (!this.slug && this.title) this.slug = slugify(this.title);
  if (this.published && !this.publishedAt) this.publishedAt = new Date();
});
styleGuideSchema.index({ published: 1, publishedAt: -1 });

const subscriberSchema = new mongoose.Schema(
  {
    contact: { type: String, required: true, unique: true, trim: true, lowercase: true },
    kind: { type: String, enum: ['email', 'phone'], required: true },
    consent: { type: Boolean, required: true },
    source: { type: String, default: 'home' },
  },
  { timestamps: true },
);

export const HomeSection = mongoose.model('HomeSection', homeSectionSchema);
export const Banner = mongoose.model('Banner', bannerSchema);
export const StyleGuide = mongoose.model('StyleGuide', styleGuideSchema);
export const Subscriber = mongoose.model('Subscriber', subscriberSchema);
