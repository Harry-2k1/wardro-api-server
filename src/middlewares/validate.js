import Joi from 'joi';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export const objectId = () =>
  Joi.string().custom((value, helpers) =>
    mongoose.isValidObjectId(value) ? value : helpers.error('any.invalid'),
  );

export const validate =
  (schemas) =>
  (req, _res, next) => {
    for (const key of ['params', 'query', 'body']) {
      if (!schemas[key]) continue;
      const { value, error } = schemas[key].validate(req[key], {
        abortEarly: false,
        stripUnknown: true,
        convert: true,
      });
      if (error) {
        return next(
          new ApiError(422, 'Validation failed', {
            code: 'VALIDATION_ERROR',
            details: error.details.map((d) => ({ path: d.path.join('.'), message: d.message })),
          }),
        );
      }
      if (key === 'query') {
        // Express 4 exposes req.query as a getter-backed object; mutate in place.
        Object.keys(req.query).forEach((k) => delete req.query[k]);
        Object.assign(req.query, value);
      } else {
        req[key] = value;
      }
    }
    next();
  };
