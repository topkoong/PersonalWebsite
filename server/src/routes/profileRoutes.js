import { Router } from 'express';
import {
  createTimelineController,
  listPublicProfiles,
  saveOwnProfile,
  showOwnProfile,
  showPublicProfile,
} from '../controllers/profileController.js';
import { requireNotBlocked } from '../middleware/requireNotBlocked.js';
import { requireSignIn } from '../middleware/requireSignIn.js';
import { educationSchema, experienceSchema } from '../validation/profileSchemas.js';

/** /profiles is the public list. /profile is always the signed-in person's own. */
export function profileRoutes() {
  const router = Router();

  router.get('/profiles', listPublicProfiles);
  router.get('/profiles/:handle', showPublicProfile);

  router.use('/profile', requireSignIn);
  router.get('/profile', showOwnProfile);
  router.put('/profile', requireNotBlocked, saveOwnProfile);

  const timelines = { experience: experienceSchema, education: educationSchema };
  for (const [list, schema] of Object.entries(timelines)) {
    const timeline = createTimelineController(list, schema);
    router.post(`/profile/${list}`, requireNotBlocked, timeline.add);
    router.delete(`/profile/${list}/:itemId`, timeline.remove);
  }
  return router;
}
