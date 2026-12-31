import { notFound } from '../middleware/errorHandler.js';
import { deleteUnusedImages, setImagesHidden } from '../services/imageService.js';
import { closeReports, saveReport } from '../services/reportService.js';
import { removalSchema, reportSchema } from '../validation/reasonSchema.js';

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

  async function changeRemoval(req, res, change) {
    // Without timestamps, because the author didn't change anything.
    const item = await Model.findByIdAndUpdate(req.params.id, change, {
      returnDocument: 'after',
      timestamps: false,
    });
    if (!item) return notFound(req, res);
    await setImagesHidden(item, Boolean(item.removal));
    res.json(item);
  }

  // Something that was taken down is still there for its author and for organizers.
  const canSee = (user, item) =>
    !item.removal || user?.isOrganizer || Boolean(user && item.author?._id.equals(user._id));

  return {
    /** Newest first. "?author=<user id>" gives only what one person published. */
    async list(req, res) {
      const filter = { removal: null };
      if (req.query.author) filter.author = String(req.query.author);
      res.json(await withAuthor(Model.find(filter).sort({ createdAt: -1 })));
    },

    /** What was taken down: everything for an organizer, and only their own for anyone else. */
    async listRemoved(req, res) {
      const filter = { removal: { $ne: null } };
      if (!req.user.isOrganizer) filter.author = req.user._id;
      res.json(await withAuthor(Model.find(filter).sort({ 'removal.removedAt': -1 })));
    },

    async show(req, res) {
      const item = await withAuthor(Model.findById(req.params.id));
      if (!item || !canSee(req.user, item)) return notFound(req, res);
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
      if (before.removal) await setImagesHidden(fields, true, before.author);
      res.json(await Model.findById(before._id));
    },

    async remove(req, res) {
      const item = await Model.findOneAndDelete(ownedBy(req));
      if (!item) return notFound(req, res);
      await deleteUnusedImages(item);
      await closeReports(item._id);
      res.status(204).end();
    },

    async takeDown(req, res) {
      const { reason } = removalSchema.parse(req.body);
      const removal = { reason, removedBy: req.user._id, removedAt: new Date() };
      await closeReports(req.params.id);
      await changeRemoval(req, res, { $set: { removal } });
    },

    async putBack(req, res) {
      await changeRemoval(req, res, { $unset: { removal: 1 } });
    },

    async report(req, res) {
      const { reason } = reportSchema.parse(req.body);
      const item = await withAuthor(Model.findById(req.params.id));
      if (!item || !canSee(req.user, item)) return notFound(req, res);
      if (item.author?._id.equals(req.user._id)) {
        return res.status(409).json({ message: "You can't report your own work" });
      }
      await saveReport(item, req.user, reason);
      res.status(204).end();
    },

    /** For an organizer who looked at it and found nothing wrong. */
    async dismissReports(req, res) {
      await closeReports(req.params.id);
      res.status(204).end();
    },
  };
}
