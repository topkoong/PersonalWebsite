import passportModule from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { User } from './models/user.js';

export function createPassport({ google }) {
  const passport = new passportModule.Passport();

  // The session keeps only the user's id. The full user is loaded per request.
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser((id, done) => {
    User.findById(id).then(user => done(null, user ?? false), done);
  });

  if (google) {
    passport.use(
      new GoogleStrategy(
        { ...google, callbackURL: '/auth/google/callback', state: true },
        (accessToken, refreshToken, profile, done) => {
          findOrCreateUser(profile).then(user => done(null, user), done);
        }
      )
    );
  }

  return passport;
}

function findOrCreateUser(profile) {
  return User.findOneAndUpdate(
    { googleId: profile.id },
    { displayName: profile.displayName, image: profile.photos?.[0]?.value ?? '' },
    { upsert: true, returnDocument: 'after' }
  );
}
