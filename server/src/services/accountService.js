import { Event } from '../models/Event.js';
import { Post } from '../models/Post.js';
import { Profile } from '../models/Profile.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { deleteUnusedImages } from './imageService.js';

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

/**
 * Removes an account, its profile and its drafts. What was published stays, with the author's name.
 * Drafts go, because nobody could open or delete them any more.
 */
export async function deleteAccount(userId) {
  for (const Model of [Post, Project, Event]) {
    for (const draft of await Model.find({ author: userId, isDraft: true })) {
      await draft.deleteOne();
      await deleteUnusedImages(draft);
    }
  }
  await Profile.deleteOne({ user: userId });
  await User.deleteOne({ _id: userId });
}
