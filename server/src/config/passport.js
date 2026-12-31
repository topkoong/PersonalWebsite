import passportModule from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { User } from '../models/User.js';
import { findOrCreateGoogleUser } from '../services/accountService.js';

/** Sets up Passport, which handles sign-in and fills `req.user` on every request. */
export function createPassport({ google, siteUrl }) {
  const passport = new passportModule.Passport();

  // The session keeps only the user's id. The full user is loaded on each request.
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser((id, done) => {
    User.findById(id).then(user => done(null, user ?? false), done);
  });

  if (google) {
    passport.use(
      new GoogleStrategy(
        // `state` makes sure that the answer from Google belongs to this browser.
        { ...google, callbackURL: `${siteUrl}/auth/google/callback`, state: true },
        (accessToken, refreshToken, googleProfile, done) => {
          findOrCreateGoogleUser(googleProfile).then(user => done(null, user), done);
        }
      )
    );
  }

  return passport;
}
