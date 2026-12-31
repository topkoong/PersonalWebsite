// npm run seed          adds the sample people, posts, projects and pictures, or resets them
// npm run seed:remove   removes them. Other records are never touched.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { loadConfig } from '../config/environment.js';
import { Event } from '../models/Event.js';
import { Image } from '../models/Image.js';
import { Post } from '../models/Post.js';
import { Profile } from '../models/Profile.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import {
  sampleEvents,
  sampleImages,
  samplePosts,
  sampleProfiles,
  sampleProjects,
  sampleUsers,
} from './sampleData.js';

const samples = [
  [User, sampleUsers],
  [Post, samplePosts],
  [Project, sampleProjects],
  [Event, sampleEvents],
  [Profile, sampleProfiles],
];

/** The picture file itself goes into the database, as with an uploaded one. */
const readSampleImage = async ({ file, ...image }) => ({
  ...image,
  contentType: 'image/webp',
  data: await readFile(new URL(`./samples/${file}`, import.meta.url)),
});

/** Removes exactly the samples, by their fixed ids. */
export async function removeSamples() {
  for (const [Model, records] of [...samples, [Image, sampleImages]]) {
    await Model.deleteMany({ _id: { $in: records.map(record => record._id) } });
  }
}

/** Adds the samples. Those that are there already are replaced, so changes to them are lost. */
export async function addSamples() {
  await removeSamples();
  for (const [Model, records] of samples) {
    // One after the other, so that people always appear in the same order.
    await Model.create(records, { ordered: true });
  }
  await Image.create(await Promise.all(sampleImages.map(readSampleImage)));
}

// Runs only when started as a command, not when imported by a test.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const config = loadConfig();
  if (config.isProduction) throw new Error('Sample data is only for local use');
  const removeOnly = process.argv.includes('--remove');

  await mongoose.connect(config.mongoUri);
  await (removeOnly ? removeSamples() : addSamples());
  await mongoose.disconnect();
  console.log(removeOnly ? 'Sample entries removed' : 'Sample entries added');
}
