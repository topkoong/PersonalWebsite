import { Router } from 'express';
import { createSessionController } from '../controllers/sessionController.js';
import { requireSignIn } from '../middleware/requireSignIn.js';

/** Signing in and out. Mounted at the root, because /auth pages are not part of /api. */
export function sessionRoutes(passport, config) {
  const router = Router();
  const session = createSessionController(config);

  router.get('/api/session', session.showSession);
  router.delete('/api/session', session.signOut);
  router.delete('/api/account', requireSignIn, session.removeAccount);

  if (config.google) {
    router.get('/auth/google', passport.authenticate('google', { scope: ['profile'] }));
    router.get(
      '/auth/google/callback',
      passport.authenticate('google', { failureRedirect: '/sign-in', successRedirect: '/dashboard' })
    );
  } else if (config.allowDevLogin) {
    router.get('/auth/dev{/:id}', session.signInAsSample);
  }

  return router;
}
