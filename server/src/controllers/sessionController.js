import { sampleUsers } from '../database/sampleData.js';
import { deleteAccount, findOrCreateSampleUser } from '../services/accountService.js';

/** Handles who is signed in. `config` decides which ways of signing in exist. */
export function createSessionController({ google, allowDevLogin }) {
  const signInUrl = google ? '/auth/google' : allowDevLogin ? '/auth/dev' : null;
  const offeredSamples = !google && allowDevLogin ? sampleUsers : [];

  return {
    /** Tells the browser who is signed in, and which sign-in buttons to show. */
    showSession({ user }, res) {
      res.json({
        user: user ?? null,
        signInUrl,
        sampleUsers: offeredSamples.map(({ _id, displayName }) => ({ id: _id, displayName })),
      });
    },

    signOut(req, res, next) {
      req.logout(error => (error ? next(error) : res.status(204).end()));
    },

    async signInAsSample(req, res, next) {
      const chosen = sampleUsers.find(({ _id }) => _id === req.params.id) ?? sampleUsers[0];
      const user = await findOrCreateSampleUser(chosen);
      req.login(user, error => (error ? next(error) : res.redirect('/dashboard')));
    },

    async removeAccount(req, res, next) {
      await deleteAccount(req.user._id);
      req.logout(error => (error ? next(error) : res.status(204).end()));
    },
  };
}
