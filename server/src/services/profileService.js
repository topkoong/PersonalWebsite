import { isValidObjectId } from 'mongoose';
import { Profile } from '../models/Profile.js';
import { User } from '../models/User.js';

const withUser = query => query.populate('user', 'displayName avatarUrl');

/** Every profile, oldest first. */
export const listProfiles = () => withUser(Profile.find().sort({ createdAt: 1, _id: 1 }));

/**
 * Finds a public profile by its handle. People can publish before they fill in a
 * profile. Their page then uses their user id as the address, and gets a profile
 * with only their name and picture.
 */
export async function findPublicProfile(handleOrUserId) {
  const byHandle = await withUser(Profile.findOne({ handle: handleOrUserId }));
  if (byHandle || !isValidObjectId(handleOrUserId)) return byHandle;

  const byUser = await withUser(Profile.findOne({ user: handleOrUserId }));
  if (byUser) return byUser;

  const user = await User.findById(handleOrUserId, 'displayName avatarUrl');
  return user && { user, skills: [], experience: [], education: [] };
}
