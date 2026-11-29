import { Router } from 'express';
import Joi from 'joi';
import mongoose from 'mongoose';
import { can } from '../middlewares/auth.js';
import { objectId, validate } from '../middlewares/validate.js';
import { ApiError } from './ApiError.js';
import { asyncHandler, escapeRegex, paginated, parsePagination } from './helpers.js';
import { invalidatePublicCaches } from './cache.js';

/**
 * Admin CRUD router for a Mongoose model.
 * Options: permission, create/update Joi schemas, searchFields, populate, sort,
 * filters(query) -> extra Mongo filter, afterSave(doc), beforeDelete(doc).
 */
export function crudRouter({
  Model,
  permission,
  create,
  update,
  searchFields = ['name'],
  populate = [],
  listPopulate = populate,
  listSelect,
  sort = { createdAt: -1 },
  filters = () => ({}),
  afterSave,
  beforeDelete,
  afterDelete,
  allowDelete = true,
}) {
  const router = Router();
  router.use(can(permission));
  const idParam = validate({ params: Joi.object({ id: objectId().required() }) });

  const withPopulate = (query, list) => {
    (list || []).forEach((p) => (query = query.populate(p)));
    return query;
  };

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const pg = parsePagination(req.query, { defaultLimit: 25, maxLimit: 200 });
      const filter = { ...(await filters(req.query)) };
      if (req.query.q) {
        const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 80)), 'i');
        const or = searchFields.map((f) => ({ [f]: rx }));
        if (mongoose.isValidObjectId(req.query.q)) or.push({ _id: req.query.q });
        filter.$or = or;
      }
      let sortBy = sort;
      if (req.query.sort) {
        const [field, dir] = String(req.query.sort).split(':');
        if (/^[a-zA-Z.]+$/.test(field)) sortBy = { [field]: dir === 'asc' ? 1 : -1 };
      }
      let query = Model.find(filter).sort(sortBy).skip(pg.skip).limit(pg.limit);
      if (listSelect) query = query.select(listSelect);
      const [items, total] = await Promise.all([withPopulate(query, listPopulate).lean(), Model.countDocuments(filter)]);
      res.json(paginated(items, total, pg));
    }),
  );

  router.get(
    '/:id',
    idParam,
    asyncHandler(async (req, res) => {
      const doc = await withPopulate(Model.findById(req.params.id), populate).lean();
      if (!doc) throw ApiError.notFound();
      res.json({ item: doc });
    }),
  );

  router.post(
    '/',
    validate({ body: create }),
    asyncHandler(async (req, res) => {
      const doc = await Model.create(req.body);
      if (afterSave) await afterSave(doc, 'create');
      invalidatePublicCaches();
      res.status(201).json({ item: doc });
    }),
  );

  router.patch(
    '/:id',
    idParam,
    validate({ body: update || create.fork(Object.keys(create.describe().keys || {}), (s) => s.optional()) }),
    asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw ApiError.notFound();
      doc.set(req.body);
      await doc.save();
      if (afterSave) await afterSave(doc, 'update');
      invalidatePublicCaches();
      res.json({ item: doc });
    }),
  );

  if (allowDelete) {
    router.delete(
      '/:id',
      idParam,
      asyncHandler(async (req, res) => {
        const doc = await Model.findById(req.params.id);
        if (!doc) throw ApiError.notFound();
        if (beforeDelete) await beforeDelete(doc);
        await doc.deleteOne();
        if (afterDelete) await afterDelete(doc);
        invalidatePublicCaches();
        res.json({ ok: true });
      }),
    );
  }

  return router;
}
