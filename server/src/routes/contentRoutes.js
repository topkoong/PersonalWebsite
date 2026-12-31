import { Router } from 'express';
import { createContentController } from '../controllers/contentController.js';
import { requireSignIn } from '../middleware/requireSignIn.js';

/** Anyone can read. Signed-in people can publish, and change only what is theirs. */
export function contentRoutes(Model, schema) {
  const router = Router();
  const content = createContentController(Model, schema);

  router.get('/', content.list);
  router.get('/:id', content.show);
  router.post('/', requireSignIn, content.create);
  router.put('/:id', requireSignIn, content.update);
  router.delete('/:id', requireSignIn, content.remove);
  return router;
}
