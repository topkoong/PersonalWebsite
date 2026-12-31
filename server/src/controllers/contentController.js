import { notFound } from '../middleware/errorHandler.js';
import { deleteUnusedImages } from '../services/imageService.js';

/** Swaps the author's id for their name, picture and profile handle. */
const withAuthor = query =>
  query.populate({
    path: 'author',
    select: 'displayName avatarUrl',
    populate: { path: 'profile', select: 'handle user' },
  });

/**
 * Posts, projects and events behave the same, so all use this. `Model` is where they are
 * stored, and `schema` is what the browser may send.
 */
export function createContentController(Model, schema) {
  // Finding by id and author together is what stops people changing each other's work.
  const ownedBy = req => ({ _id: req.params.id, author: req.user._id });

  return {
    /** Newest first. "?author=<user id>" gives only what one person published. */
    async list(req, res) {
      const filter = req.query.author ? { author: String(req.query.author) } : {};
      res.json(await withAuthor(Model.find(filter).sort({ createdAt: -1 })));
    },

    async show(req, res) {
      const item = await withAuthor(Model.findById(req.params.id));
      if (!item) return notFound(req, res);
      res.json(item);
    },

    async create(req, res) {
      const fields = schema.parse(req.body);
      const item = await Model.create({ ...fields, author: req.user._id, authorName: req.user.displayName });
      res.status(201).json(item);
    },

    async update(req, res) {
      const fields = schema.parse(req.body);
      const before = await Model.findOneAndUpdate(ownedBy(req), fields, { returnDocument: 'before' });
      if (!before) return notFound(req, res);
      await deleteUnusedImages(before, fields);
      res.json(await Model.findById(before._id));
    },

    async remove(req, res) {
      const item = await Model.findOneAndDelete(ownedBy(req));
      if (!item) return notFound(req, res);
      await deleteUnusedImages(item);
      res.status(204).end();
    },
  };
}
