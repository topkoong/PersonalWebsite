import { Router } from 'express';
import { createContentController } from '../controllers/contentController.js';
import { requireNotBlocked } from '../middleware/requireNotBlocked.js';
import { requireOrganizer } from '../middleware/requireOrganizer.js';
import { requireSignIn } from '../middleware/requireSignIn.js';

/**
 * Anyone can read. Signed-in people can publish, report things, and change only what is theirs.
 * Someone who is blocked can only read, and delete what is theirs.
 * Organizers can also take something down and put it back.
 */
export function contentRoutes(Model, schema) {
  const router = Router();
  const content = createContentController(Model, schema);

  router.get('/', content.list);
  router.get('/mine', requireSignIn, content.listOwn);
  router.get('/removed', requireSignIn, requireOrganizer, content.listRemoved);
  router.get('/:id', content.show);
  router.post('/', requireSignIn, requireNotBlocked, content.create);
  router.put('/:id', requireSignIn, requireNotBlocked, content.update);
  // Someone who is blocked may still hide their work, so the controller checks that.
  router.put('/:id/visibility', requireSignIn, content.changeVisibility);
  router.delete('/:id', requireSignIn, content.remove);
  router.put('/:id/removal', requireSignIn, requireOrganizer, content.takeDown);
  router.delete('/:id/removal', requireSignIn, requireOrganizer, content.putBack);
  router.post('/:id/reports', requireSignIn, requireNotBlocked, content.report);
  router.delete('/:id/reports', requireSignIn, requireOrganizer, content.dismissReports);
  return router;
}
