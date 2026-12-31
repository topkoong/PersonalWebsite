import { Router } from 'express';
import { requireLogin } from '../middleware/requireLogin.js';
import { notFound } from '../middleware/errors.js';

// Posts and projects behave the same: anyone can read them, signed-in people can
// add them, and only the person who added one can change or delete it.
export function ownedCollection(Model, schema) {
  const router = Router();
  const mine = req => ({ _id: req.params.id, _user: req.user._id });

  router.get('/', async (req, res) => {
    res.json(await Model.find().sort({ datePosted: -1 }));
  });

  router.get('/:id', async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) return notFound(req, res);
    res.json(item);
  });

  router.post('/', requireLogin, async (req, res) => {
    const item = await Model.create({ ...schema.parse(req.body), _user: req.user._id });
    res.status(201).json(item);
  });

  router.put('/:id', requireLogin, async (req, res) => {
    const changes = schema.parse(req.body);
    const item = await Model.findOneAndUpdate(mine(req), changes, { returnDocument: 'after' });
    if (!item) return notFound(req, res);
    res.json(item);
  });

  router.delete('/:id', requireLogin, async (req, res) => {
    const item = await Model.findOneAndDelete(mine(req));
    if (!item) return notFound(req, res);
    res.status(204).end();
  });

  return router;
}
