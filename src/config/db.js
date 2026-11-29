import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

mongoose.set('strictQuery', true);

let listenersAttached = false;
let pending;

/** Connects once and reuses the connection; safe to call on every serverless invocation. */
export async function ensureDb() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  pending ||= connectDb().finally(() => {
    pending = undefined;
  });
  return pending;
}

export async function connectDb(uri = env.MONGO_URI) {
  if (!listenersAttached) {
    listenersAttached = true;
    mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
    mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
  }
  await mongoose.connect(uri, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 10000,
    autoIndex: !env.isProd,
  });
  logger.info('MongoDB connected');
  return mongoose.connection;
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
