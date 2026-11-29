import 'dotenv/config';
import Joi from 'joi';

const requiredInProd = (schema) =>
  schema.when('NODE_ENV', { is: 'production', then: Joi.required(), otherwise: Joi.optional().allow('') });

const schema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(4000),
  LOG_LEVEL: Joi.string().valid('fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent').default('info'),
  TRUST_PROXY: Joi.number().integer().min(0).default(1),

  MONGO_URI: Joi.string()
    .uri({ scheme: ['mongodb', 'mongodb+srv'] })
    .required(),

  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_TTL: Joi.string().default('15m'),
  REFRESH_TTL_DAYS: Joi.number().integer().min(1).default(30),
  COOKIE_DOMAIN: Joi.string().allow('').default(''),

  CORS_ORIGINS: Joi.string().default('http://localhost:5173,http://localhost:5174'),

  OTP_PROVIDER: Joi.string().valid('msg91', 'console').default('console'),
  OTP_TTL_SECONDS: Joi.number().integer().default(300),
  MSG91_AUTH_KEY: Joi.string().allow('').default(''),
  MSG91_TEMPLATE_ID: Joi.string().allow('').default(''),

  RAZORPAY_KEY_ID: requiredInProd(Joi.string()),
  RAZORPAY_KEY_SECRET: requiredInProd(Joi.string()),
  RAZORPAY_WEBHOOK_SECRET: requiredInProd(Joi.string()),

  CLOUDINARY_CLOUD_NAME: Joi.string().allow('').default(''),
  CLOUDINARY_API_KEY: Joi.string().allow('').default(''),
  CLOUDINARY_API_SECRET: Joi.string().allow('').default(''),
  CLOUDINARY_FOLDER: Joi.string().default('wardro'),

  FREE_DELIVERY_THRESHOLD: Joi.number().default(999),
  STANDARD_DELIVERY_FEE: Joi.number().default(49),
  PENDING_ORDER_TTL_MINUTES: Joi.number().default(30),
  PUBLIC_UPLOAD_BASE_URL: Joi.string().allow('').default(''),
}).unknown(true);

const { value, error } = schema.validate(process.env, { abortEarly: false, convert: true });

if (error) {
  console.error('Invalid environment configuration:');
  for (const detail of error.details) console.error(`  - ${detail.message}`);
  process.exit(1);
}

if (value.NODE_ENV === 'production' && value.OTP_PROVIDER !== 'msg91') {
  console.error('OTP_PROVIDER must be "msg91" in production');
  process.exit(1);
}

export const env = Object.freeze({
  ...value,
  isProd: value.NODE_ENV === 'production',
  isTest: value.NODE_ENV === 'test',
  corsOrigins: value.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean),
  razorpayEnabled: Boolean(value.RAZORPAY_KEY_ID && value.RAZORPAY_KEY_SECRET),
  cloudinaryEnabled: Boolean(value.CLOUDINARY_CLOUD_NAME && value.CLOUDINARY_API_KEY && value.CLOUDINARY_API_SECRET),
});
