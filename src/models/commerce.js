import mongoose from 'mongoose';
import { FULFILMENT_TYPES, ORDER_STATUSES, PAYMENT_METHODS, PURCHASE_MODES } from '../constants.js';
import { baseOptions, mediaSchema } from './shared.js';

const { ObjectId } = mongoose.Schema.Types;

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: ObjectId, ref: 'Product', required: true },
    variantId: { type: ObjectId, required: true },
    qty: { type: Number, required: true, min: 1, max: 10 },
    look: { type: ObjectId, ref: 'Look' },
    lookGroupId: { type: String },
    slot: { type: String },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User' },
    guestId: { type: String },
    items: { type: [cartItemSchema], default: [] },
    fulfilment: { type: String, enum: FULFILMENT_TYPES, default: 'standard' },
    mode: { type: String, enum: PURCHASE_MODES, default: 'buy' },
    couponCode: { type: String, uppercase: true, trim: true },
    pincode: { type: String, trim: true },
    city: { type: String, trim: true },
    expiresAt: { type: Date },
  },
  baseOptions,
);
cartSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { user: { $type: 'objectId' } } });
cartSchema.index({ guestId: 1 }, { unique: true, partialFilterExpression: { guestId: { $type: 'string' } } });
cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: ObjectId, ref: 'Product', required: true },
    variantId: { type: ObjectId, required: true },
    sku: String,
    title: String,
    brandName: String,
    image: String,
    color: String,
    size: String,
    qty: Number,
    price: Number,
    mrp: Number,
    look: { type: ObjectId, ref: 'Look' },
    lookTitle: String,
    lookGroupId: String,
    partner: { type: ObjectId, ref: 'Partner' },
    returned: { type: Boolean, default: false },
  },
  { _id: true },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: ObjectId, ref: 'User', required: true, index: true },
    items: [orderItemSchema],
    address: {
      name: String,
      phone: String,
      line1: String,
      line2: String,
      landmark: String,
      city: String,
      state: String,
      pincode: String,
    },
    fulfilment: { type: String, enum: FULFILMENT_TYPES, required: true },
    mode: { type: String, enum: PURCHASE_MODES, default: 'buy' },
    pricing: {
      mrpTotal: Number,
      subtotal: Number,
      productDiscount: Number,
      lookDiscount: { type: Number, default: 0 },
      couponDiscount: { type: Number, default: 0 },
      deliveryFee: Number,
      total: Number,
    },
    coupon: { code: String, discount: Number },
    payment: {
      method: { type: String, enum: PAYMENT_METHODS, required: true },
      status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded', 'cod_pending'], default: 'pending' },
      razorpayOrderId: { type: String, index: true },
      razorpayPaymentId: String,
      refundId: String,
      paidAt: Date,
    },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending_payment', index: true },
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES },
        at: { type: Date, default: Date.now },
        note: String,
        by: String,
        _id: false,
      },
    ],
    stockReleased: { type: Boolean, default: false },
    expiresAt: { type: Date },
  },
  baseOptions,
);
orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, expiresAt: 1 });

const reviewSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['product', 'look'], required: true },
    product: { type: ObjectId, ref: 'Product' },
    look: { type: ObjectId, ref: 'Look' },
    brand: { type: ObjectId, ref: 'Brand' },
    user: { type: ObjectId, ref: 'User', required: true },
    userName: { type: String, default: 'Wardro customer' },
    rating: { type: Number, min: 1, max: 5, required: true },
    title: { type: String, trim: true, maxlength: 120, default: '' },
    body: { type: String, trim: true, maxlength: 2000, default: '' },
    media: { type: [mediaSchema], default: [] },
    fit: { type: String, enum: ['small', 'true', 'large', ''], default: '' },
    verifiedPurchase: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  },
  baseOptions,
);
reviewSchema.index({ product: 1, status: 1, createdAt: -1 });
reviewSchema.index({ look: 1, status: 1, createdAt: -1 });
reviewSchema.index({ brand: 1, status: 1 });
reviewSchema.index(
  { user: 1, product: 1 },
  { unique: true, partialFilterExpression: { kind: 'product' } },
);
reviewSchema.index({ user: 1, look: 1 }, { unique: true, partialFilterExpression: { kind: 'look' } });

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true, unique: true },
    products: [{ type: ObjectId, ref: 'Product' }],
    looks: [{ type: ObjectId, ref: 'Look' }],
    brands: [{ type: ObjectId, ref: 'Brand' }],
  },
  baseOptions,
);

const recentlyViewedSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true, unique: true },
    items: [
      {
        kind: { type: String, enum: ['product', 'look'], required: true },
        ref: { type: ObjectId, required: true },
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true },
);

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, trim: true, default: '' },
    type: { type: String, enum: ['percent', 'flat'], required: true },
    value: { type: Number, required: true, min: 0 },
    maxDiscount: { type: Number, default: 0 },
    minOrder: { type: Number, default: 0 },
    prepaidOnly: { type: Boolean, default: false },
    firstOrderOnly: { type: Boolean, default: false },
    perUserLimit: { type: Number, default: 0 },
    usageLimit: { type: Number, default: 0 },
    usedCount: { type: Number, default: 0 },
    validFrom: { type: Date },
    validTo: { type: Date },
    showOnSite: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  baseOptions,
);

const processedWebhookSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    event: String,
  },
  { timestamps: true },
);
processedWebhookSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export const Cart = mongoose.model('Cart', cartSchema);
export const Order = mongoose.model('Order', orderSchema);
export const Review = mongoose.model('Review', reviewSchema);
export const Wishlist = mongoose.model('Wishlist', wishlistSchema);
export const RecentlyViewed = mongoose.model('RecentlyViewed', recentlyViewedSchema);
export const Coupon = mongoose.model('Coupon', couponSchema);
export const ProcessedWebhook = mongoose.model('ProcessedWebhook', processedWebhookSchema);
