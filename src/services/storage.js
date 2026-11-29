import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

if (env.cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

export const uploader = ({ maxMb = 8, allowVideo = false, maxFiles = 10 } = {}) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMb * 1024 * 1024, files: maxFiles },
    fileFilter(_req, file, cb) {
      const ok = IMAGE_TYPES.includes(file.mimetype) || (allowVideo && VIDEO_TYPES.includes(file.mimetype));
      cb(ok ? null : ApiError.badRequest(`Unsupported file type: ${file.mimetype}`), ok);
    },
  });

export async function storeFile(file, { folder = 'misc' } = {}) {
  const kind = file.mimetype.startsWith('video/') ? 'video' : 'image';

  if (env.cloudinaryEnabled) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: `${env.CLOUDINARY_FOLDER}/${folder}`, resource_type: kind },
        (err, res) => (err ? reject(err) : resolve(res)),
      );
      stream.end(file.buffer);
    }).catch(() => {
      throw new ApiError(502, 'Upload failed. Please try again.');
    });
    return { url: result.secure_url, publicId: result.public_id, kind };
  }

  if (env.isProd) throw new ApiError(500, 'File storage is not configured');
  const ext = path.extname(file.originalname || '').toLowerCase() || (kind === 'video' ? '.mp4' : '.jpg');
  const name = `${crypto.randomUUID()}${ext}`;
  const dir = path.resolve('uploads', folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), file.buffer);
  const base = env.PUBLIC_UPLOAD_BASE_URL || `http://localhost:${env.PORT}`;
  return { url: `${base}/uploads/${folder}/${name}`, publicId: `${folder}/${name}`, kind };
}

export async function removeFile(publicId, kind = 'image') {
  if (!publicId || !env.cloudinaryEnabled) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: kind }).catch(() => {});
}
