import mongoose from 'mongoose';
import { baseOptions } from './shared.js';

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: 'Home' },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true, default: '' },
    landmark: { type: String, trim: true, default: '' },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true, match: /^\d{6}$/ },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true, timestamps: false },
);

const userSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true, unique: true, trim: true, match: /^[6-9]\d{9}$/ },
    name: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true },
    gender: { type: String, enum: ['men', 'women', 'other', ''], default: '' },
    addresses: { type: [addressSchema], default: [] },
    preferredSizes: {
      top: { type: String, default: '' },
      bottom: { type: String, default: '' },
      footwear: { type: String, default: '' },
    },
    marketingOptIn: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
    lastLoginAt: { type: Date },
    ordersCount: { type: Number, default: 0 },
  },
  baseOptions,
);
userSchema.index({ createdAt: -1 });

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['superadmin', 'manager', 'editor'], default: 'editor' },
    active: { type: Boolean, default: true },
    failedLogins: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },
    lastLoginAt: { type: Date },
  },
  baseOptions,
);

const otpSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true, index: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const refreshTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    subject: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    typ: { type: String, enum: ['user', 'admin'], required: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
    userAgent: { type: String },
    ip: { type: String },
  },
  { timestamps: true },
);
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const User = mongoose.model('User', userSchema);
export const Admin = mongoose.model('Admin', adminSchema);
export const Otp = mongoose.model('Otp', otpSchema);
export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
