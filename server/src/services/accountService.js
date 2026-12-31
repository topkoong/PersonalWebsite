import { Profile } from '../models/Profile.js';
import { User } from '../models/User.js';

/** Finds the account for a Google sign-in, or creates it, and refreshes the name and picture. */
export function findOrCreateGoogleUser({ id, displayName, photos }) {
  return User.findOneAndUpdate(
    { googleId: id },
    { displayName, avatarUrl: photos?.[0]?.value ?? '' },
    { upsert: true, returnDocument: 'after' }
  );
}

/** Signs in a sample person on a developer's computer, adding the account if needed. */
export function findOrCreateSampleUser({ _id, ...fields }) {
  return User.findByIdAndUpdate(_id, fields, { upsert: true, returnDocument: 'after' });
}

/** Removes an account and its profile. Posts and projects stay, with the author's name. */
export async function deleteAccount(userId) {
  await Profile.deleteOne({ user: userId });
  await User.deleteOne({ _id: userId });
}
