import request from 'supertest';
import { expect, test } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/environment.js';
import { Profile } from '../src/models/Profile.js';
import { sampleUsers } from '../src/database/sampleData.js';
import { User } from '../src/models/User.js';
import { createPassport } from '../src/config/passport.js';
import { findOrCreateGoogleUser } from '../src/services/accountService.js';
import { app, mali, post, profile, signInAs, useTestDatabase } from './helpers.js';

useTestDatabase();

test('signing in and out changes the session', async () => {
  const agent = await signInAs(mali);
  const signedIn = await agent.get('/api/session').expect(200);
  expect(signedIn.body.user).toMatchObject({ id: mali._id, displayName: mali.displayName });
  expect(signedIn.body.sampleUsers).toHaveLength(sampleUsers.length);

  await agent.delete('/api/session').expect(204);
  const signedOut = await agent.get('/api/session');
  expect(signedOut.body.user).toBeNull();
});

test('an unknown sample id signs in the first sample person', async () => {
  const agent = await signInAs({ _id: 'nobody' });
  expect((await agent.get('/api/session')).body.user.id).toBe(mali._id);
});

test('with Google keys, signing in goes to Google and back to this site', async () => {
  const googleApp = createApp(
    loadConfig({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret', SITE_URL: 'https://example.com/' })
  );
  const { body } = await request(googleApp).get('/api/session').expect(200);
  expect(body).toEqual({ user: null, googleSignInUrl: '/auth/google', sampleUsers: [] });
  const { headers } = await request(googleApp).get('/auth/google').expect(302);
  const address = new URL(headers.location);
  expect(address.host).toBe('accounts.google.com');
  expect(address.searchParams.get('redirect_uri')).toBe('https://example.com/auth/google/callback');
});

test('on your own computer, sample people are offered next to Google', async () => {
  const both = { GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret', DEV_LOGIN: 'true' };
  const { body } = await request(createApp(loadConfig(both)))
    .get('/api/session')
    .expect(200);
  expect(body.googleSignInUrl).toBe('/auth/google');
  expect(body.sampleUsers[0]).toEqual({
    id: mali._id,
    displayName: mali.displayName,
    signInUrl: `/auth/dev/${mali._id}`,
  });
});

test('without any way to sign in, there is no address for it', async () => {
  const { body } = await request(createApp(loadConfig({})))
    .get('/api/session')
    .expect(200);
  expect(body).toEqual({ user: null, googleSignInUrl: null, sampleUsers: [] });
});

test('a Google account is created once, then kept up to date', async () => {
  const google = { id: 'g-1', displayName: 'Old name', photos: [{ value: 'https://example.com/a.jpg' }] };
  const first = await findOrCreateGoogleUser(google);
  const second = await findOrCreateGoogleUser({ id: 'g-1', displayName: 'New name' });
  expect(second.id).toBe(first.id);
  expect(second.displayName).toBe('New name');
  expect(await User.countDocuments()).toBe(1);
});

test('when Google confirms who someone is, their account is signed in', async () => {
  const passport = createPassport({ google: { clientID: 'id', clientSecret: 'secret' } });
  const google = { id: 'g-2', displayName: 'Top' };
  // Google itself can't be part of a test, so this calls what runs after it answers.
  const user = await new Promise((resolve, reject) => {
    passport
      ._strategy('google')
      ._verify('token', 'token', google, (error, found) => (error ? reject(error) : resolve(found)));
  });
  expect(user.displayName).toBe('Top');
});

test('deleting an account removes the profile, signs out, and keeps the posts', async () => {
  const agent = await signInAs(mali);
  await agent.put('/api/profile').send(profile).expect(200);
  const { body: created } = await agent.post('/api/posts').send(post).expect(201);
  await agent.delete('/api/account').expect(204);

  expect(await Profile.countDocuments()).toBe(0);
  expect((await agent.get('/api/session')).body.user).toBeNull();
  const { body: kept } = await request(app).get(`/api/posts/${created.id}`).expect(200);
  expect(kept).toMatchObject({ author: null, authorName: mali.displayName });
});
