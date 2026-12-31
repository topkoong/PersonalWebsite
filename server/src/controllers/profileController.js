import { notFound } from '../middleware/errorHandler.js';
import { Profile } from '../models/Profile.js';
import { findPublicProfile, listProfiles } from '../services/profileService.js';
import { profileSchema } from '../validation/profileSchemas.js';

/** Everyone who filled in a profile, for the Members page. */
export async function listPublicProfiles(req, res) {
  res.json(await listProfiles());
}

/** One person, found by handle or by user id. Organizers also learn whether the person is blocked. */
export async function showPublicProfile(req, res) {
  const profile = await findPublicProfile(req.params.handle, req.user?.isOrganizer);
  if (!profile) return notFound(req, res);
  res.json(profile);
}

/** The signed-in person's own profile, or null if they haven't made one. */
export async function showOwnProfile(req, res) {
  res.json(await Profile.findOne({ user: req.user._id }));
}

/** Creates the profile the first time, and updates it after that. */
export async function saveOwnProfile(req, res) {
  const profile = await Profile.findOneAndUpdate({ user: req.user._id }, profileSchema.parse(req.body), {
    upsert: true,
    returnDocument: 'after',
  });
  res.json(profile);
}

/**
 * Experience and education are both lists inside a profile, so both use this.
 * `list` is the name of the field: "experience" or "education".
 */
export function createTimelineController(list, schema) {
  return {
    async add(req, res) {
      const item = schema.parse(req.body);
      const profile = await Profile.findOneAndUpdate(
        { user: req.user._id },
        { $push: { [list]: { $each: [item], $sort: { startDate: -1 } } } },
        { returnDocument: 'after' }
      );
      if (!profile) return res.status(409).json({ message: 'Create your profile first' });
      res.status(201).json(profile);
    },

    async remove(req, res) {
      const profile = await Profile.findOneAndUpdate(
        { user: req.user._id },
        { $pull: { [list]: { _id: req.params.itemId } } },
        { returnDocument: 'after' }
      );
      if (!profile) return notFound(req, res);
      res.json(profile);
    },
  };
}
