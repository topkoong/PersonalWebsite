// npm run migrate   renames the 2018 collections and fields to the current ones.
//
// Safe to run more than once: it only touches records that still have an old name.
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { loadConfig } from '../config/environment.js';

const has = name => ({ [name]: { $exists: true } });
const dateOr = field => ({ $ifNull: [field, { $toDate: '$_id' }] });
const timestampsFrom = field => ({ createdAt: dateOr(field), updatedAt: dateOr(field) });

// Turns { from, to, current } into { startDate, endDate }, keeping the fields in `names`.
const convertTimeline = (list, names) => ({
  $map: {
    input: { $ifNull: [`$${list}`, []] },
    as: 'item',
    in: {
      _id: '$$item._id',
      ...Object.fromEntries(Object.entries(names).map(([to, from]) => [to, `$$item.${from}`])),
      description: '$$item.description',
      startDate: '$$item.from',
      endDate: { $ifNull: ['$$item.to', null] },
    },
  },
});

const splitByComma = field => ({
  $filter: {
    input: {
      $map: { input: { $split: [{ $ifNull: [field, ''] }, ','] }, in: { $trim: { input: '$$this' } } },
    },
    cond: { $ne: ['$$this', ''] },
  },
});

const coverImage = {
  coverImageUrl: { $ifNull: ['$image', ''] },
  coverImageAlt: { $ifNull: ['$imageAlt', ''] },
};

// For each collection: which records are old, their new fields, and the fields to drop.
const conversions = {
  users: {
    old: has('image'),
    set: { avatarUrl: '$image', ...timestampsFrom('$createdAt') },
    unset: ['image'],
  },
  posts: {
    old: { $or: [has('_user'), has('datePosted')] },
    set: {
      author: '$_user',
      authorName: { $ifNull: ['$author', 'Unknown'] },
      ...coverImage,
      ...timestampsFrom('$datePosted'),
    },
    unset: ['_user', 'image', 'imageAlt', 'datePosted'],
  },
  projects: {
    old: { $or: [has('_user'), has('technology')] },
    set: {
      author: '$_user',
      authorName: { $ifNull: ['$creator', 'Unknown'] },
      technologies: splitByComma('$technology'),
      ...coverImage,
      ...timestampsFrom('$datePosted'),
    },
    unset: ['_user', 'creator', 'technology', 'image', 'imageAlt', 'datePosted'],
  },
  profiles: {
    old: has('_user'),
    set: {
      user: '$_user',
      websiteUrl: '$website',
      githubUsername: '$githubusername',
      socialLinks: '$social',
      experience: convertTimeline('experience', { title: 'title', company: 'company', location: 'location' }),
      education: convertTimeline('education', {
        school: 'school',
        degree: 'degree',
        fieldOfStudy: 'fieldofstudy',
      }),
      ...timestampsFrom('$date'),
    },
    unset: ['_user', 'website', 'githubusername', 'social', 'date'],
  },
  images: {
    old: has('_user'),
    set: { owner: '$_user', contentType: '$type', ...timestampsFrom('$dateAdded') },
    unset: ['_user', 'type', 'dateAdded'],
  },
};

const OLD_POSTS = 'blogposts';

/** Whether the database has a collection with this name. */
async function hasCollection(db, name) {
  return (await db.listCollections({ name }).toArray()).length > 0;
}

/** Whether any record still has the old names. */
export async function needsMigration(db) {
  if (await hasCollection(db, OLD_POSTS)) return true;
  for (const [name, { old }] of Object.entries(conversions)) {
    if (await db.collection(name).findOne(old)) return true;
  }
  return false;
}

/** Converts everything, and returns how many records changed in each collection. */
export async function migrate(db) {
  if (await hasCollection(db, OLD_POSTS)) {
    // Copies the posts across, then removes the old collection once they are safe.
    await db
      .collection(OLD_POSTS)
      .aggregate([{ $merge: { into: 'posts', whenMatched: 'keepExisting' } }])
      .toArray();
    await db.collection(OLD_POSTS).drop();
  }

  const changed = {};
  for (const [name, { old, set, unset }] of Object.entries(conversions)) {
    const result = await db.collection(name).updateMany(old, [{ $set: set }, { $unset: unset }]);
    changed[name] = result.modifiedCount;
  }
  return changed;
}

// Runs only when started as a command, not when imported by the server or a test.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mongoose.connect(loadConfig().mongoUri, { autoIndex: false });
  console.log('Records converted:', await migrate(mongoose.connection.db));
  await mongoose.disconnect();
}
