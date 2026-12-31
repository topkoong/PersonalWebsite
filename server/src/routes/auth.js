import { Router } from 'express';
import { sampleUsers } from '../sampleData.js';
import { User } from '../models/user.js';

export function authRoutes(passport, { google, devLogin }) {
  const router = Router();

  // Tells the client who is signed in and which sign-in button to show.
  router.get('/api/session', (req, res) => {
    const { user } = req;
    res.json({
      user: user ? { id: user.id, displayName: user.displayName, image: user.image } : null,
      // Only for trying the site locally, where you can sign in as any sample user.
      sampleUsers: !google && devLogin ? sampleUsers.map(({ _id, displayName }) => ({ id: _id, displayName })) : [],
      loginUrl: google ? '/auth/google' : devLogin ? '/auth/dev' : null,
    });
  });

  router.post('/api/logout', (req, res, next) => {
    req.logout(error => (error ? next(error) : res.status(204).end()));
  });

  if (google) {
    router.get('/auth/google', passport.authenticate('google', { scope: ['profile'] }));
    router.get(
      '/auth/google/callback',
      passport.authenticate('google', { failureRedirect: '/', successRedirect: '/dashboard' })
    );
  } else if (devLogin) {
    router.get('/auth/dev{/:id}', async (req, res, next) => {
      const chosen = sampleUsers.find(({ _id }) => _id === req.params.id) ?? sampleUsers[0];
      const user = await User.findByIdAndUpdate(chosen._id, chosen, {
        upsert: true,
        returnDocument: 'after',
      });
      req.login(user, error => (error ? next(error) : res.redirect('/dashboard')));
    });
  }

  return router;
}
