import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { Image } from '../src/models/image.js';
import { Post } from '../src/models/post.js';
import { Profile } from '../src/models/profile.js';
import { User } from '../src/models/user.js';
import { sampleUsers } from '../src/sampleData.js';

// A database of its own, because every test starts by emptying it.
const TEST_DB = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/personal-website-test';
const app = createApp(loadConfig({ DEV_LOGIN: 'true' }));

const post = { title: 'Hello', tag: 'life', body: '<p>Hi</p>' };
const profile = { handle: 'top', status: 'Developer', skills: 'React, Node ,' };
const job = { title: 'Engineer', company: 'Acme', from: '2020-01-01', to: '' };

async function signedIn(as = '') {
  const agent = request.agent(app);
  await agent.get(`/auth/dev/${as}`).expect(302).expect('location', '/dashboard');
  return agent;
}

before(async () => {
  await mongoose.connect(TEST_DB, { serverSelectionTimeoutMS: 3000 });
  await Profile.init(); // wait for the unique handle index
});
beforeEach(() => Promise.all(Object.values(mongoose.models).map(model => model.deleteMany())));
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('signing in and out changes the session', async () => {
  const agent = await signedIn();
  let session = await agent.get('/api/session').expect(200);
  assert.equal(session.body.user.displayName, sampleUsers[0].displayName);
  await agent.post('/api/logout').expect(204);
  session = await agent.get('/api/session');
  assert.equal(session.body.user, null);
});

test('the development sign-in does not exist in production', async () => {
  const config = loadConfig({
    NODE_ENV: 'production', DEV_LOGIN: 'true', SESSION_SECRET: 'x', MONGO_URI: 'mongodb://unused',
  });
  assert.equal(config.devLogin, false);
  assert.throws(() => loadConfig({ NODE_ENV: 'production' }), /SESSION_SECRET/);
});

test('changing anything needs a sign-in', async () => {
  await request(app).post('/api/posts').send(post).expect(401);
  await request(app).put('/api/projects/5a5a5a5a5a5a5a5a5a5a5a11').expect(401);
  await request(app).get('/api/profile').expect(401);
  await request(app).delete('/api/profile').expect(401);
});

test('a post can be added, read, edited and deleted', async () => {
  const agent = await signedIn();
  const { body: created } = await agent.post('/api/posts').send(post).expect(201);
  await agent.put(`/api/posts/${created._id}`).send({ ...post, title: 'Changed' }).expect(200);
  const { body: read } = await request(app).get(`/api/posts/${created._id}`).expect(200);
  assert.equal(read.title, 'Changed');
  assert.equal(read.datePosted, created.datePosted);
  await agent.delete(`/api/posts/${created._id}`).expect(204);
  await request(app).get(`/api/posts/${created._id}`).expect(404);
});

test('an entry shows who added it, and can be listed by person', async () => {
  const agent = await signedIn();
  const other = await signedIn(sampleUsers[1]._id);
  await agent.put('/api/profile').send(profile);
  await agent.post('/api/posts').send(post).expect(201);
  await other.post('/api/posts').send({ ...post, title: 'Theirs', author: 'Somebody else' }).expect(201);

  const { body: all } = await request(app).get('/api/posts').expect(200);
  assert.deepEqual(all.map(item => item.title), ['Theirs', 'Hello']);
  assert.equal(all[0].author, sampleUsers[1].displayName);
  assert.equal(all[1]._user.displayName, sampleUsers[0].displayName);
  assert.equal(all[1]._user.profile.handle, 'top');
  const { body: mine } = await request(app).get(`/api/posts?user=${sampleUsers[0]._id}`).expect(200);
  assert.deepEqual(mine.map(item => item.title), ['Hello']);
});

test('a picture can be added, shown, replaced and deleted with its post', async () => {
  const file = Buffer.from('not really a picture');
  const upload = (agent, type = 'image/png') => agent.post('/api/images').set('Content-Type', type).send(file);
  await upload(request(app)).expect(401);
  const agent = await signedIn();
  await upload(agent, 'image/svg+xml').expect(415);
  await agent.post('/api/posts').send({ ...post, image: 'https://example.com/x.png' }).expect(400);

  const first = (await upload(agent).expect(201)).body.url;
  const second = (await upload(agent).expect(201)).body.url;
  const { body: created } = await agent.post('/api/posts').send({ ...post, image: first }).expect(201);
  const shown = await request(app).get(first).expect(200).expect('content-type', 'image/png');
  assert.deepEqual(shown.body, file);
  await agent.put(`/api/posts/${created._id}`).send({ ...post, body: `<img src="${second}">` }).expect(200);
  await request(app).get(first).expect(404);
  await request(app).get(second).expect(200);
  await agent.delete(`/api/posts/${created._id}`).expect(204);
  assert.equal(await Image.countDocuments(), 0);
});

test("nobody can change someone else's post", async () => {
  const other = await User.create({ displayName: 'Other' });
  const theirs = await Post.create({ ...post, _user: other._id });
  const agent = await signedIn();
  await agent.put(`/api/posts/${theirs.id}`).send(post).expect(404);
  await agent.delete(`/api/posts/${theirs.id}`).expect(404);
  assert.equal(await Post.countDocuments(), 1);
});

test('missing fields are reported by name, and odd ids are not found', async () => {
  const agent = await signedIn();
  const { body } = await agent.post('/api/projects').send({ title: 'Only a title' }).expect(400);
  assert.deepEqual(Object.keys(body.fields).sort(), ['description', 'technology']);
  await request(app).get('/api/posts/not-an-id').expect(404);
  await request(app).get('/api/nothing-here').expect(404);
});

test('a profile is created, then edited, and shows its owner publicly', async () => {
  const agent = await signedIn();
  assert.equal((await agent.get('/api/profile')).body, null);
  const { body } = await agent.put('/api/profile').send(profile).expect(200);
  assert.deepEqual(body.skills, ['React', 'Node']);
  await agent.put('/api/profile').send({ ...profile, status: 'Manager' }).expect(200);
  const shown = await request(app).get('/api/profiles/top').expect(200);
  assert.equal(shown.body.status, 'Manager');
  assert.equal(shown.body._user.displayName, sampleUsers[0].displayName);
  assert.equal(await Profile.countDocuments(), 1);
});

test('a person without a profile still has a public page', async () => {
  const agent = await signedIn();
  const { body: created } = await agent.post('/api/posts').send(post).expect(201);
  const { body } = await request(app).get(`/api/profiles/${created._user}`).expect(200);
  assert.equal(body._user.displayName, sampleUsers[0].displayName);
  assert.equal(body.googleId, undefined);
  assert.deepEqual(body.skills, []);
  await request(app).get('/api/profiles/5a5a5a5a5a5a5a5a5a5a5aff').expect(404);
});

test('a profile rejects unsafe links and taken handles', async () => {
  const agent = await signedIn();
  const unsafe = await agent.put('/api/profile').send({ ...profile, website: 'javascript:alert(1)' }).expect(400);
  assert.ok(unsafe.body.fields.website);
  await Profile.create({ handle: 'top', status: 'x', skills: ['x'], _user: new mongoose.Types.ObjectId() });
  const taken = await agent.put('/api/profile').send(profile).expect(400);
  assert.equal(taken.body.fields.handle, 'That handle is taken');
});

test('deleting an experience removes only that one', async () => {
  const agent = await signedIn();
  await agent.post('/api/profile/experience').send(job).expect(409);
  await agent.put('/api/profile').send(profile);
  await agent.post('/api/profile/experience').send(job).expect(201);
  const { body } = await agent.post('/api/profile/experience').send({ ...job, company: 'Newer', from: '2022-01-01' });
  assert.deepEqual(body.experience.map(entry => entry.company), ['Newer', 'Acme']);
  assert.equal(body.experience[0].current, true);
  const left = await agent.delete(`/api/profile/experience/${body.experience[0]._id}`).expect(200);
  assert.deepEqual(left.body.experience.map(entry => entry.company), ['Acme']);
  await agent.post('/api/profile/experience').send({ ...job, to: '2019-01-01' }).expect(400);
  await agent.post('/api/profile/education').send({ school: 'SU', degree: 'MS', fieldofstudy: 'CS', from: '' }).expect(400);
});

test('deleting an account removes the profile and signs out', async () => {
  const agent = await signedIn();
  await agent.put('/api/profile').send(profile);
  await agent.delete('/api/profile').expect(204);
  assert.equal(await Profile.countDocuments(), 0);
  assert.equal((await agent.get('/api/session')).body.user, null);
});
