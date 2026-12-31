import express, { Router } from 'express';
import { notFound } from '../middleware/errors.js';
import { requireLogin } from '../middleware/requireLogin.js';
import { Image } from '../models/image.js';

// SVG is left out on purpose, because an SVG file can contain code.
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const oneYear = 365 * 24 * 60 * 60;

export function imageRoutes() {
  const router = Router();

  // The request body is the picture file itself.
  router.post('/', requireLogin, express.raw({ type: imageTypes, limit: '3mb' }), async (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(415).json({ message: 'Choose a JPEG, PNG, WebP or GIF picture' });
    }
    const image = await Image.create({ data: req.body, type: req.get('content-type'), _user: req.user._id });
    res.status(201).json({ url: `/api/images/${image.id}` });
  });

  router.get('/:id', async (req, res) => {
    const image = await Image.findById(req.params.id);
    if (!image) return notFound(req, res);
    // A picture never changes after it is added, so browsers can keep it.
    res.set('Cache-Control', `public, max-age=${oneYear}, immutable`).type(image.type).send(image.data);
  });

  return router;
}

// Deletes the pictures an entry used and no longer does. Called after an entry is
// changed (with its new version) or deleted (with nothing).
export async function deleteUnusedImages(before, after = {}) {
  const kept = new Set(imageIds(after));
  const unused = imageIds(before).filter(id => !kept.has(id));
  if (unused.length > 0) await Image.deleteMany({ _id: { $in: unused }, _user: before._user });
}

const imageIds = ({ image = '', body = '' }) =>
  [...`${image} ${body}`.matchAll(/\/api\/images\/([a-f\d]{24})/g)].map(match => match[1]);
