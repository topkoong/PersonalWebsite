import { notFound } from '../middleware/errorHandler.js';
import { Image } from '../models/Image.js';
import { saveImage } from '../services/imageService.js';

const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

/** Saves a picture before the post is saved, and answers with its address for the form to keep. */
export async function uploadImage(req, res) {
  // express.raw() only fills the body for the file types the route allows.
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(415).json({ message: 'Choose a JPEG, PNG, WebP or GIF picture' });
  }
  const url = await saveImage({ data: req.body, contentType: req.get('content-type'), owner: req.user._id });
  res.status(201).json({ url });
}

/** Sends the picture. A hidden one is only for its owner and for organizers. */
export async function showImage(req, res) {
  const image = await Image.findById(req.params.id);
  if (!image) return notFound(req, res);
  if (image.isHidden) {
    if (!req.user?.isOrganizer && !image.owner.equals(req.user?._id)) return notFound(req, res);
    // Not kept by the browser, so that signing out hides it again.
    return res.set('Cache-Control', 'private, no-store').type(image.contentType).send(image.data);
  }
  // A picture never changes after it is added, so browsers can keep it.
  res.set('Cache-Control', `public, max-age=${ONE_YEAR_IN_SECONDS}, immutable`);
  res.type(image.contentType).send(image.data);
}
