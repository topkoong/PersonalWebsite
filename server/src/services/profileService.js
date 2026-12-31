import { isValidObjectId } from 'mongoose';
import { Profile } from '../models/Profile.js';
import { User } from '../models/User.js';

const PUBLIC_FIELDS = 'displayName avatarUrl';

const withUser = (query, fields = PUBLIC_FIELDS) => query.populate('user', fields);

/** Every profile, oldest first. */
export const listProfiles = () => withUser(Profile.find().sort({ createdAt: 1, _id: 1 }));

/**
 * Finds a public profile by its handle. People can publish before they fill in a
 * profile. Their page then uses their user id as the address, and gets a profile
 * with only their name and picture. Only organizers see whether someone is blocked.
 */
export async function findPublicProfile(handleOrUserId, isForOrganizer = false) {
  const fields = isForOrganizer ? `${PUBLIC_FIELDS} block isOrganizer` : PUBLIC_FIELDS;
  const byHandle = await withUser(Profile.findOne({ handle: handleOrUserId }), fields);
  if (byHandle || !isValidObjectId(handleOrUserId)) return byHandle;

  const byUser = await withUser(Profile.findOne({ user: handleOrUserId }), fields);
  if (byUser) return byUser;

  const user = await User.findById(handleOrUserId, fields);
  return user && { user, skills: [], experience: [], education: [] };
}
