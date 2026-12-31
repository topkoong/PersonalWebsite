import express, { Router } from 'express';
import { showImage, uploadImage } from '../controllers/imageController.js';
import { requireNotBlocked } from '../middleware/requireNotBlocked.js';
import { requireSignIn } from '../middleware/requireSignIn.js';

// SVG is left out on purpose, because an SVG file can contain code.
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/** Uploading needs an account. Looking doesn't, unless the picture is hidden. */
export function imageRoutes() {
  const router = Router();
  // The request body is the picture file itself.
  router.post(
    '/',
    requireSignIn,
    requireNotBlocked,
    express.raw({ type: IMAGE_TYPES, limit: '3mb' }),
    uploadImage
  );
  router.get('/:id', showImage);
  return router;
}
