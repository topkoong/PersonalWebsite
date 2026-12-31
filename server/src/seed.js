// npm run seed          adds the sample entries, or resets them
// npm run seed:remove   removes them. Other entries are never touched.
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { loadConfig } from './config.js';
import { Image } from './models/image.js';
import { Post } from './models/post.js';
import { Profile } from './models/profile.js';
import { Project } from './models/project.js';
import { User } from './models/user.js';
import { sampleImages, samplePosts, sampleProfiles, sampleProjects, sampleUsers } from './sampleData.js';

const config = loadConfig();
if (config.production) throw new Error('Sample data is only for local use');

const removeOnly = process.argv.includes('--remove');
const images = await Promise.all(
  sampleImages.map(async ({ file, ...image }) => ({
    ...image,
    type: 'image/webp',
    data: await readFile(new URL(`./samples/${file}`, import.meta.url)),
  }))
);
const samples = [
  [User, sampleUsers],
  [Image, images],
  [Post, samplePosts],
  [Project, sampleProjects],
  [Profile, sampleProfiles],
];

await mongoose.connect(config.mongoUri);
for (const [Model, documents] of samples) {
  await Model.deleteMany({ _id: { $in: documents.map(document => document._id) } });
  if (!removeOnly) await Model.create(documents);
}
await mongoose.disconnect();
console.log(removeOnly ? 'Sample entries removed' : 'Sample entries added');
