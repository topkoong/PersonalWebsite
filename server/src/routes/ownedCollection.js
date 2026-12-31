import { Router } from 'express';
import { requireLogin } from '../middleware/requireLogin.js';
import { notFound } from '../middleware/errors.js';
import { deleteUnusedImages } from './images.js';

// Adds the name, picture and profile address of the person who added an entry.
const withOwner = query =>
  query.populate({
    path: '_user',
    select: 'displayName image',
    populate: { path: 'profile', select: 'handle _user' },
  });

// Posts and projects behave the same: anyone can read them, signed-in people can
// add them, and only the person who added one can change or delete it.
// `nameField` keeps the owner's name on the entry, for when their account is gone.
export function ownedCollection(Model, schema, nameField) {
  const router = Router();
  const mine = req => ({ _id: req.params.id, _user: req.user._id });

  // Newest first. "?user=<id>" gives only the entries one person added.
  router.get('/', async (req, res) => {
    const filter = req.query.user ? { _user: String(req.query.user) } : {};
    res.json(await withOwner(Model.find(filter).sort({ datePosted: -1 })));
  });

  router.get('/:id', async (req, res) => {
    const item = await withOwner(Model.findById(req.params.id));
    if (!item) return notFound(req, res);
    res.json(item);
  });

  router.post('/', requireLogin, async (req, res) => {
    const { _id, displayName } = req.user;
    const item = await Model.create({ ...schema.parse(req.body), [nameField]: displayName, _user: _id });
    res.status(201).json(item);
  });

  router.put('/:id', requireLogin, async (req, res) => {
    const changes = schema.parse(req.body);
    const before = await Model.findOneAndUpdate(mine(req), changes, { returnDocument: 'before' });
    if (!before) return notFound(req, res);
    await deleteUnusedImages(before, changes);
    res.json(await Model.findById(before._id));
  });

  router.delete('/:id', requireLogin, async (req, res) => {
    const item = await Model.findOneAndDelete(mine(req));
    if (!item) return notFound(req, res);
    await deleteUnusedImages(item);
    res.status(204).end();
  });

  return router;
}
