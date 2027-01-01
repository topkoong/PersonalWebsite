// ./start-demo.sh runs this to fill the demo's own database. It can't reach any other one.
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { setOrganizer } from './organizer.js';
import { sampleUsers } from './sampleData.js';
import { addSamples } from './seed.js';

const DEMO_DATABASE = 'mongodb://127.0.0.1:27017/personal-website-demo';
const demoOrganizer = sampleUsers.find(({ displayName }) => displayName === 'Ploy Sample');

/**
 * Fills the connected database with the samples, and makes one of them the organizer.
 * It leaves a demo that is there already as it is, unless `startAgain` is true: then everything in it is deleted.
 */
export async function prepareDemo({ startAgain = false } = {}) {
  if (startAgain) await mongoose.connection.dropDatabase();
  if (await User.exists({})) return false;
  await addSamples();
  await setOrganizer(demoOrganizer._id, true);
  return true;
}

// Runs only when started as a command, not when imported by a test.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mongoose.connect(DEMO_DATABASE);
  const isNew = await prepareDemo({ startAgain: process.argv.includes('--reset') });
  await mongoose.disconnect();
  console.log(
    isNew ? 'The demo is fresh. Ploy Sample is the organizer.' : 'Going on with the demo as you left it.'
  );
}
