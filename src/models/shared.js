import mongoose from 'mongoose';
import { MEDIA_TAGS } from '../constants.js';

export const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
    kind: { type: String, enum: ['image', 'video'], default: 'image' },
    tag: { type: String, enum: MEDIA_TAGS, default: 'front' },
    publicId: { type: String },
  },
  { _id: false },
);

export const seoSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true },
    description: { type: String, trim: true },
  },
  { _id: false },
);

export const baseOptions = {
  timestamps: true,
  toJSON: { virtuals: true, versionKey: false },
  toObject: { virtuals: true, versionKey: false },
};
