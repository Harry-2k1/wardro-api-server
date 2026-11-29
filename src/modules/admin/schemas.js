import Joi from 'joi';
import {
  ALT_TAGS,
  BANNER_PLACEMENTS,
  GENDERS,
  HOME_SECTION_TYPES,
  LOOK_GENDERS,
  MEDIA_TAGS,
  PIECE_SLOTS,
} from '../../constants.js';
import { objectId } from '../../middlewares/validate.js';

const str = (max = 200) => Joi.string().trim().max(max).allow('');
const slug = Joi.string()
  .trim()
  .lowercase()
  .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(96)
  .messages({ 'string.pattern.base': 'Slug may contain lowercase letters, numbers and hyphens' });
const url = Joi.string().trim().max(1000).allow('');
const status = Joi.string().valid('draft', 'active', 'archived');
const seo = Joi.object({ title: str(120), description: str(300) });
const media = Joi.array()
  .items(
    Joi.object({
      url: Joi.string().trim().max(1000).required(),
      alt: str(160),
      kind: Joi.string().valid('image', 'video').default('image'),
      tag: Joi.string()
        .valid(...MEDIA_TAGS)
        .default('front'),
      publicId: str(300),
    }),
  )
  .max(12);
const schedule = { active: Joi.boolean(), startsAt: Joi.date().allow(null), endsAt: Joi.date().allow(null) };

export const brandSchema = Joi.object({
  name: Joi.string().trim().max(80).required(),
  slug,
  tagline: str(200),
  story: str(2000),
  logo: url,
  hero: Joi.object({ url: url.required(), alt: str(160), kind: Joi.string().valid('image', 'video') }).allow(null),
  city: str(60),
  genders: Joi.array().items(Joi.string().valid(...GENDERS)),
  isFeatured: Joi.boolean(),
  newOnWardro: Joi.boolean(),
  active: Joi.boolean(),
  seo,
});

export const categorySchema = Joi.object({
  name: Joi.string().trim().max(60).required(),
  slug,
  gender: Joi.string()
    .valid(...GENDERS)
    .required(),
  parent: objectId().allow(null),
  image: url,
  slot: Joi.string().valid(...PIECE_SLOTS),
  order: Joi.number().integer(),
  isTrending: Joi.boolean(),
  active: Joi.boolean(),
  seo,
});

export const occasionSchema = Joi.object({
  name: Joi.string().trim().max(60).required(),
  slug,
  tagline: str(200),
  image: url,
  imageWomen: url,
  subOccasions: Joi.array().items(
    Joi.object({ name: Joi.string().max(60).required(), slug, priceHint: str(40), image: url }),
  ),
  order: Joi.number().integer(),
  active: Joi.boolean(),
  seo,
});

export const trendSchema = Joi.object({
  name: Joi.string().trim().max(60).required(),
  slug,
  description: str(300),
  image: url,
  order: Joi.number().integer(),
  active: Joi.boolean(),
});

export const partnerSchema = Joi.object({
  name: Joi.string().trim().max(80).required(),
  slug,
  style: str(80),
  description: str(600),
  city: Joi.string().trim().max(60).required(),
  address: str(300),
  pincode: Joi.string().pattern(/^\d{6}$/).allow(''),
  location: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2),
  }),
  image: url,
  brands: Joi.array().items(objectId()),
  verified: Joi.boolean(),
  expressEnabled: Joi.boolean(),
  availableToday: Joi.boolean(),
  contactPhone: str(20),
  active: Joi.boolean(),
});

const tier = Joi.object({ enabled: Joi.boolean(), label: str(30), eta: str(30), fee: Joi.number().min(0) });
export const zoneSchema = Joi.object({
  name: Joi.string().trim().max(80).required(),
  city: Joi.string().trim().max(60).required(),
  pincodes: Joi.array().items(Joi.string().pattern(/^\d{6}$/)).max(5000),
  tiers: Joi.object({ express: tier, today: tier, standard: tier }),
  buyTryEnabled: Joi.boolean(),
  active: Joi.boolean(),
});

const variant = Joi.object({
  _id: objectId(),
  sku: Joi.string().trim().uppercase().max(40).required(),
  color: Joi.string().trim().max(40).required(),
  colorHex: Joi.string()
    .pattern(/^#[0-9a-fA-F]{6}$/)
    .default('#111111'),
  size: Joi.string().trim().max(10).required(),
  mrp: Joi.number().min(0).required(),
  price: Joi.number().min(0).max(Joi.ref('mrp')).required().messages({ 'number.max': 'Price cannot exceed MRP' }),
  stock: Joi.number().integer().min(0).required(),
});

export const productSchema = Joi.object({
  title: Joi.string().trim().max(160).required(),
  slug,
  brand: objectId().required(),
  partner: objectId().allow(null),
  category: objectId().required(),
  gender: Joi.string()
    .valid(...GENDERS)
    .required(),
  slot: Joi.string()
    .valid(...PIECE_SLOTS)
    .required(),
  typeLabel: str(40),
  description: str(4000),
  fit: str(30),
  specs: Joi.array()
    .items(Joi.object({ label: Joi.string().max(40).required(), value: Joi.string().max(120).required() }))
    .max(20),
  care: Joi.array().items(Joi.string().max(120)).max(12),
  sizeFit: Joi.object({ modelInfo: str(160), fitNote: str(300), chart: Joi.any() }),
  story: Joi.object({
    title: str(80),
    image: url,
    points: Joi.array()
      .items(Joi.object({ title: Joi.string().max(80).required(), body: str(400) }))
      .max(5),
  }),
  media,
  variants: Joi.array().items(variant).min(1).max(120).required(),
  occasions: Joi.array().items(objectId()),
  trends: Joi.array().items(objectId()),
  styles: Joi.array().items(Joi.string().max(30)),
  tags: Joi.array().items(Joi.string().max(30)).max(30),
  isNewDrop: Joi.boolean(),
  isBestseller: Joi.boolean(),
  isTrending: Joi.boolean(),
  isExpressEligible: Joi.boolean(),
  isBuyTryEligible: Joi.boolean(),
  returnDays: Joi.number().integer().min(0).max(30),
  status,
  seo,
});

export const lookSchema = Joi.object({
  title: Joi.string().trim().max(120).required(),
  slug,
  gender: Joi.string()
    .valid(...LOOK_GENDERS)
    .required(),
  occasion: objectId().required(),
  subOccasion: str(40),
  style: str(30),
  styleLabel: str(60),
  description: str(1000),
  whyItWorks: Joi.object({ title: str(80), body: str(1000) }),
  media,
  pieces: Joi.array()
    .items(
      Joi.object({
        _id: objectId(),
        slot: Joi.string()
          .valid(...PIECE_SLOTS)
          .required(),
        label: Joi.string().trim().max(40).required(),
        product: objectId().required(),
        defaultVariant: objectId().allow(null),
        optional: Joi.boolean(),
        alternatives: Joi.array()
          .items(
            Joi.object({
              product: objectId().required(),
              tags: Joi.array().items(Joi.string().valid(...ALT_TAGS)),
            }),
          )
          .max(12),
      }),
    )
    .min(2)
    .max(8)
    .required(),
  finishingTouches: Joi.array().items(objectId()).max(6),
  variations: Joi.array()
    .items(Joi.object({ label: Joi.string().max(40).required(), look: objectId().required() }))
    .max(3),
  brand: objectId().allow(null),
  partner: objectId().allow(null),
  trends: Joi.array().items(objectId()),
  tags: Joi.array().items(Joi.string().max(30)).max(30),
  bundleDiscountPct: Joi.number().min(0).max(50),
  isFeatured: Joi.boolean(),
  status,
  seo,
});

export const couponSchema = Joi.object({
  code: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z0-9]{3,20}$/)
    .required(),
  description: str(200),
  type: Joi.string().valid('percent', 'flat').required(),
  value: Joi.number()
    .min(1)
    .when('type', { is: 'percent', then: Joi.number().max(90) })
    .required(),
  maxDiscount: Joi.number().min(0),
  minOrder: Joi.number().min(0),
  prepaidOnly: Joi.boolean(),
  firstOrderOnly: Joi.boolean(),
  perUserLimit: Joi.number().integer().min(0),
  usageLimit: Joi.number().integer().min(0),
  validFrom: Joi.date().allow(null),
  validTo: Joi.date().allow(null),
  showOnSite: Joi.boolean(),
  active: Joi.boolean(),
});

export const bannerSchema = Joi.object({
  placement: Joi.string().valid(...BANNER_PLACEMENTS),
  eyebrow: str(60),
  title: Joi.string().trim().max(80).required(),
  subtitle: str(160),
  ctaLabel: str(30),
  ctaHref: str(300),
  badge: str(40),
  image: Joi.string().trim().max(1000).required(),
  imageMobile: url,
  theme: Joi.string().valid('dark', 'light'),
  gender: Joi.string().valid('all', 'men', 'women'),
  order: Joi.number().integer(),
  ...schedule,
});

export const homeSectionSchema = Joi.object({
  type: Joi.string()
    .valid(...HOME_SECTION_TYPES)
    .required(),
  title: str(80),
  subtitle: str(200),
  gender: Joi.string().valid('all', 'men', 'women'),
  order: Joi.number().integer(),
  config: Joi.object().unknown(true),
  ...schedule,
});

export const styleGuideSchema = Joi.object({
  title: Joi.string().trim().max(120).required(),
  slug,
  excerpt: str(300),
  cover: url,
  body: Joi.string().max(50_000).allow(''),
  tags: Joi.array().items(Joi.string().max(30)),
  readMinutes: Joi.number().integer().min(1).max(60),
  relatedLooks: Joi.array().items(objectId()).max(8),
  relatedProducts: Joi.array().items(objectId()).max(12),
  published: Joi.boolean(),
  seo,
});

export const adminUserSchema = Joi.object({
  name: Joi.string().trim().max(80).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(10).max(128),
  role: Joi.string().valid('superadmin', 'manager', 'editor').required(),
  active: Joi.boolean(),
});
