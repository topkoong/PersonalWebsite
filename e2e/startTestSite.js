// Empties the test database, adds the sample people, and starts the real server.
import mongoose from 'mongoose';
import { addSamples } from '../server/src/database/seed.js';

const { MONGO_URI } = process.env;
if (!MONGO_URI?.endsWith('-e2e')) throw new Error('This empties its database, so it only runs on a test one');

await mongoose.connect(MONGO_URI);
await mongoose.connection.dropDatabase();
await addSamples();
await mongoose.disconnect();
await import('../server/src/index.js');
