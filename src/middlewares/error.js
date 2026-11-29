import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(err, req, res, _next) {
  let error = err;

  if (error instanceof mongoose.Error.ValidationError) {
    error = new ApiError(422, 'Validation failed', {
      code: 'VALIDATION_ERROR',
      details: Object.values(error.errors).map((e) => ({ path: e.path, message: e.message })),
    });
  } else if (error instanceof mongoose.Error.CastError) {
    error = ApiError.badRequest(`Invalid ${error.path}`);
  } else if (error?.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || 'field';
    error = ApiError.conflict(`A record with this ${field} already exists`, { code: 'DUPLICATE' });
  } else if (error?.type === 'entity.too.large') {
    error = new ApiError(413, 'Payload too large');
  } else if (error?.name === 'MulterError') {
    error = ApiError.badRequest(error.message);
  } else if (!(error instanceof ApiError)) {
    req.log?.error({ err: error }, 'Unhandled error');
    error = new ApiError(500, env.isProd ? 'Something went wrong' : error.message || 'Internal error');
  }

  if (error.status >= 500) req.log?.error({ err }, error.message);

  res.status(error.status).json({
    error: {
      code: error.code,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
      requestId: req.id,
    },
  });
}
