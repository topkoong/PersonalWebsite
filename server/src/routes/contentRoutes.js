import { Router } from 'express';
import { createContentController } from '../controllers/contentController.js';
import { requireOrganizer } from '../middleware/requireOrganizer.js';
import { requireSignIn } from '../middleware/requireSignIn.js';

/**
 * Anyone can read. Signed-in people can publish, and change only what is theirs.
 * Organizers can also take something down and put it back.
 */
export function contentRoutes(Model, schema) {
  const router = Router();
  const content = createContentController(Model, schema);

  router.get('/', content.list);
  router.get('/removed', requireSignIn, content.listRemoved);
  router.get('/:id', content.show);
  router.post('/', requireSignIn, content.create);
  router.put('/:id', requireSignIn, content.update);
  router.delete('/:id', requireSignIn, content.remove);
  router.put('/:id/removal', requireSignIn, requireOrganizer, content.takeDown);
  router.delete('/:id/removal', requireSignIn, requireOrganizer, content.putBack);
  return router;
}
