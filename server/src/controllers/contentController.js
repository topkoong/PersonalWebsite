import { notFound } from '../middleware/errorHandler.js';
import { PUBLIC_ONLY } from '../models/contentFields.js';
import { deleteUnusedImages, updateImageVisibility } from '../services/imageService.js';
import { closeReports, saveReport } from '../services/reportService.js';
import { removalSchema, reportSchema } from '../validation/reasonSchema.js';
import { visibilitySchema } from '../validation/visibilitySchema.js';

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

  /** Takes something down or puts it back. Drafts are left alone, because nobody else sees them. */
  async function changeRemoval(req, res, change) {
    // Without timestamps, because the author didn't change anything.
    const item = await Model.findOneAndUpdate({ _id: req.params.id, isDraft: { $ne: true } }, change, {
      returnDocument: 'after',
      timestamps: false,
    });
    if (!item) return notFound(req, res);
    await updateImageVisibility(item);
    if (item.removal) await closeReports(item._id);
    res.json(item);
  }

  /** Authors see all of their own work. Organizers also see what was taken down, but no drafts. */
  function canSee(user, item) {
    if (user && item.author?._id.equals(user._id)) return true;
    if (item.isDraft) return false;
    return !item.removal || Boolean(user?.isOrganizer);
  }

  function setVisibility(item, isDraft) {
    item.isDraft = isDraft;
    // Making it a draft and publishing it again keeps the first date.
    if (!isDraft) item.publishedAt ??= new Date();
  }

  return {
    /** Newest first. "?author=<user id>" gives only what one person published. */
    async list(req, res) {
      const filter = { ...PUBLIC_ONLY };
      if (req.query.author) filter.author = String(req.query.author);
      const items = await withAuthor(Model.find(filter));
      // Sorted here, because older records have no publishedAt in the database.
      res.json(items.sort((a, b) => b.publishedAt - a.publishedAt));
    },

    /** Everything the signed-in person made: published, drafts, and what was taken down. */
    async listOwn(req, res) {
      res.json(await Model.find({ author: req.user._id }).sort({ createdAt: -1 }));
    },

    /** What was taken down, for organizers. */
    async listRemoved(req, res) {
      const filter = { ...PUBLIC_ONLY, removal: { $ne: null } };
      res.json(await withAuthor(Model.find(filter).sort({ 'removal.removedAt': -1 })));
    },

    async show(req, res) {
      const item = await withAuthor(Model.findById(req.params.id));
      if (!item || !canSee(req.user, item)) return notFound(req, res);
      res.json(item);
    },

    async create(req, res) {
      const { isDraft = false, ...fields } = schema.parse(req.body);
      const item = new Model({ ...fields, author: req.user._id, authorName: req.user.displayName });
      setVisibility(item, isDraft);
      await item.save();
      await updateImageVisibility(item);
      res.status(201).json(item);
    },

    async update(req, res) {
      const { isDraft, ...fields } = schema.parse(req.body);
      const item = await Model.findOne(ownedBy(req));
      if (!item) return notFound(req, res);
      const before = item.toObject();
      item.set(fields);
      if (isDraft !== undefined) setVisibility(item, isDraft);
      await item.save();
      await deleteUnusedImages(before, item);
      await updateImageVisibility(item);
      res.json(item);
    },

    /** Publishes a draft, or makes something a draft that only its author sees. */
    async changeVisibility(req, res) {
      const { isDraft } = visibilitySchema.parse(req.body);
      if (!isDraft && req.user.block) {
        return res.status(403).json({ message: 'An organizer blocked this account' });
      }
      const item = await Model.findOne(ownedBy(req));
      if (!item) return notFound(req, res);
      setVisibility(item, isDraft);
      await item.save();
      await updateImageVisibility(item);
      res.json(item);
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
