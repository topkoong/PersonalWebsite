import { Router } from 'express';
import { blockMember, listBlocked, showReports, unblockMember } from '../controllers/organizerController.js';
import { requireOrganizer } from '../middleware/requireOrganizer.js';
import { requireSignIn } from '../middleware/requireSignIn.js';

/** What only organizers can use. Taking things down is in contentRoutes.js. */
export function organizerRoutes() {
  const router = Router();
  const organizerOnly = [requireSignIn, requireOrganizer];

  router.get('/reports', organizerOnly, showReports);
  router.get('/members/blocked', organizerOnly, listBlocked);
  router.put('/members/:id/block', organizerOnly, blockMember);
  router.delete('/members/:id/block', organizerOnly, unblockMember);
  return router;
}
