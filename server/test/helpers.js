import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/environment.js';
import { Profile } from '../src/models/Profile.js';
import { sampleUsers } from '../src/database/sampleData.js';

// A database of its own, because every test starts by emptying it.
const TEST_DATABASE = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/personal-website-test';

export const app = createApp(loadConfig({ DEV_LOGIN: 'true' }));
export const [mali, kenji] = sampleUsers;

export const post = { title: 'Hello', tag: 'life', body: '<p>Hi</p>' };
export const profile = { handle: 'top', status: 'Developer', skills: 'React, Node ,' };

/** Call once at the top of a test file that needs MongoDB. */
export function useTestDatabase() {
  beforeAll(async () => {
    await mongoose.connect(TEST_DATABASE, { serverSelectionTimeoutMS: 3000 });
    await Profile.init(); // wait for the unique indexes
  });
  beforeEach(() => Promise.all(Object.values(mongoose.models).map(model => model.deleteMany())));
  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
}

/** A browser that is signed in as a sample person and keeps its cookies. */
export async function signInAs({ _id } = mali) {
  const agent = request.agent(app);
  await agent.get(`/auth/dev/${_id}`).expect(302).expect('location', '/dashboard');
  return agent;
}
