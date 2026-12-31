import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { notFound } from '../middleware/errors.js';
import { requireLogin } from '../middleware/requireLogin.js';
import { Profile } from '../models/profile.js';
import { User } from '../models/user.js';
import { educationSchema, experienceSchema, profileSchema } from '../schemas.js';

const withOwner = query => query.populate('_user', 'displayName image');

// /profiles is the public list. /profile is always the signed-in person's own.
export function profileRoutes() {
  const router = Router();

  router.get('/profiles', async (req, res) => {
    res.json(await withOwner(Profile.find().sort({ date: 1 })));
  });

  router.get('/profiles/:handle', async (req, res) => {
    const { handle } = req.params;
    const profile = (await withOwner(Profile.findOne({ handle }))) ?? (await profileFromAccount(handle));
    if (!profile) return notFound(req, res);
    res.json(profile);
  });

  router.use('/profile', requireLogin);

  router.get('/profile', async (req, res) => {
    res.json(await Profile.findOne({ _user: req.user._id }));
  });

  // Creates the profile the first time, and updates it after that.
  router.put('/profile', async (req, res) => {
    const profile = await Profile.findOneAndUpdate(
      { _user: req.user._id },
      profileSchema.parse(req.body),
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    res.json(profile);
  });

  router.delete('/profile', async (req, res, next) => {
    await Profile.deleteOne({ _user: req.user._id });
    await User.deleteOne({ _id: req.user._id });
    req.logout(error => (error ? next(error) : res.status(204).end()));
  });

  addEntryRoutes(router, 'experience', experienceSchema);
  addEntryRoutes(router, 'education', educationSchema);
  return router;
}

// People can post before they fill in a profile. Their page then uses their account
// id as the address, and shows their name and what they added.
async function profileFromAccount(id) {
  if (!isValidObjectId(id)) return null;
  const user = await User.findById(id, 'displayName image');
  if (!user) return null;
  return (await withOwner(Profile.findOne({ _user: id }))) ?? { _user: user, skills: [], experience: [], education: [] };
}

// Experience and education are both lists of dated entries inside a profile.
function addEntryRoutes(router, list, schema) {
  router.post(`/profile/${list}`, async (req, res) => {
    const entry = schema.parse(req.body);
    const profile = await Profile.findOneAndUpdate(
      { _user: req.user._id },
      { $push: { [list]: { $each: [entry], $sort: { from: -1 } } } },
      { returnDocument: 'after' }
    );
    if (!profile) return res.status(409).json({ message: 'Create your profile first' });
    res.status(201).json(profile);
  });

  router.delete(`/profile/${list}/:entryId`, async (req, res) => {
    const profile = await Profile.findOneAndUpdate(
      { _user: req.user._id },
      { $pull: { [list]: { _id: req.params.entryId } } },
      { returnDocument: 'after' }
    );
    if (!profile) return notFound(req, res);
    res.json(profile);
  });
}
