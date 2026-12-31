// Members report things, and organizers handle reports and block people.
import request from 'supertest';
import { beforeEach, expect, test } from 'vitest';
import { setOrganizer } from '../src/database/organizer.js';
import { sampleUsers } from '../src/database/sampleData.js';
import { Report } from '../src/models/Report.js';
import { User } from '../src/models/User.js';
import { app, kenji, mali, post, profile, signInAs, useTestDatabase } from './helpers.js';

useTestDatabase();

const ana = sampleUsers[2];
const reason = 'This is an advertisement';
let author;
let member;
let organizer;
let id;

beforeEach(async () => {
  author = await signInAs(mali);
  member = await signInAs(kenji);
  organizer = await signInAs(ana);
  await setOrganizer(ana._id, true);
  id = (await author.post('/api/posts').send(post).expect(201)).body.id;
});

const report = (agent, text = reason) => agent.post(`/api/posts/${id}/reports`).send({ reason: text });
const openReports = async () => (await organizer.get('/api/reports').expect(200)).body;
const block = (agent, userId) => agent.put(`/api/members/${userId}/block`).send({ reason });

test('a member reports a post, and only organizers read it', async () => {
  await report(request(app)).expect(401);
  await report(member, ' ').expect(400);
  await report(author).expect(409); // their own
  await report(member).expect(204);

  const [found, ...others] = await openReports();
  expect(others).toEqual([]);
  expect(found).toMatchObject({ kind: 'Post', reason, reporterName: kenji.displayName });
  expect(found.item).toMatchObject({ id, title: post.title, authorName: mali.displayName });

  await request(app).get('/api/reports').expect(401);
  await author.get('/api/reports').expect(403);
  const { body } = await author.get(`/api/posts/${id}`);
  expect(JSON.stringify(body)).not.toContain(reason);
});

test('reporting twice changes the reason instead of adding a report', async () => {
  await report(member).expect(204);
  await report(member, 'Spam').expect(204);
  expect((await openReports()).map(found => found.reason)).toEqual(['Spam']);
});

test('dismissing, taking down or deleting closes the reports, and keeps them', async () => {
  await report(member).expect(204);
  await member.delete(`/api/posts/${id}/reports`).expect(403);
  await organizer.delete(`/api/posts/${id}/reports`).expect(204);
  expect(await openReports()).toEqual([]);

  await report(member).expect(204);
  await organizer.put(`/api/posts/${id}/removal`).send({ reason }).expect(200);
  expect(await openReports()).toEqual([]);
  await report(member).expect(404); // it is hidden now

  await organizer.delete(`/api/posts/${id}/removal`).expect(200);
  await report(member).expect(204);
  await author.delete(`/api/posts/${id}`).expect(204);
  expect(await openReports()).toEqual([]);
  expect(await Report.countDocuments()).toBe(3);
});

test('projects can be reported too', async () => {
  const project = { title: 'Bus board', technologies: 'Python', description: 'Shows buses' };
  const { body } = await author.post('/api/projects').send(project).expect(201);
  await member.post(`/api/projects/${body.id}/reports`).send({ reason }).expect(204);
  expect((await openReports())[0]).toMatchObject({ kind: 'Project', item: { title: 'Bus board' } });
});

test('only an organizer blocks people, and never another organizer', async () => {
  await block(request(app), kenji._id).expect(401);
  await block(member, mali._id).expect(403);
  await block(organizer, ana._id).expect(409);
  await block(organizer, '5a5a5a5a5a5a5a5a5a5a0999').expect(404);
  await organizer.put(`/api/members/${kenji._id}/block`).send({}).expect(400);
  await block(organizer, kenji._id).expect(200);
  await member.delete(`/api/members/${kenji._id}/block`).expect(403);
  await organizer.delete('/api/members/5a5a5a5a5a5a5a5a5a5a0999/block').expect(404);
});

test('a blocked member can read and delete their own work, and nothing else', async () => {
  await author.put('/api/profile').send(profile).expect(200);
  await block(organizer, mali._id).expect(200);
  // It works at once, without signing in again.
  await author.post('/api/posts').send(post).expect(403);
  await author.put(`/api/posts/${id}`).send(post).expect(403);
  await author.post(`/api/posts/${id}/reports`).send({ reason }).expect(403);
  await author.post('/api/images').set('Content-Type', 'image/png').send(Buffer.from('x')).expect(403);
  await author.put('/api/profile').send(profile).expect(403);
  await author.post('/api/profile/experience').send({}).expect(403);

  expect((await author.get('/api/session')).body.user.block.reason).toBe(reason);
  await author.get(`/api/posts/${id}`).expect(200);
  await author.delete(`/api/posts/${id}`).expect(204);
});

test('signing in again or deleting the account does not lift the block', async () => {
  await block(organizer, kenji._id).expect(200);
  await member.delete('/api/account').expect(403);
  const again = await signInAs(kenji);
  await again.post('/api/posts').send(post).expect(403);
  expect(await User.countDocuments()).toBe(3);
});

test('unblocking lets someone publish again', async () => {
  await block(organizer, kenji._id).expect(200);
  await organizer.delete(`/api/members/${kenji._id}/block`).expect(200);
  await member.post('/api/posts').send(post).expect(201);
});

test('only organizers see who is blocked', async () => {
  await block(organizer, kenji._id).expect(200);
  const { body } = await organizer.get('/api/members/blocked').expect(200);
  expect(body.map(user => user.displayName)).toEqual([kenji.displayName]);
  await author.get('/api/members/blocked').expect(403);

  const address = `/api/profiles/${kenji._id}`;
  expect((await organizer.get(address)).body.user.block.reason).toBe(reason);
  for (const agent of [author, request(app)]) {
    expect((await agent.get(address)).body.user).not.toHaveProperty('block');
  }
});
