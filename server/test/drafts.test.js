// Authors choose whether others can see what they made.
import mongoose from 'mongoose';
import request from 'supertest';
import { beforeEach, expect, test } from 'vitest';
import { setOrganizer } from '../src/database/organizer.js';
import { sampleUsers } from '../src/database/sampleData.js';
import { Post } from '../src/models/Post.js';
import { describePage } from '../src/seo/describePage.js';
import { createSitemap } from '../src/seo/sitemap.js';
import { app, kenji, mali, post, signInAs, useTestDatabase } from './helpers.js';

useTestDatabase();

const ana = sampleUsers[2];
const reason = 'Spam';
let author;
let member;
let organizer;

beforeEach(async () => {
  author = await signInAs(mali);
  member = await signInAs(kenji);
  organizer = await signInAs(ana);
  await setOrganizer(ana._id, true);
});

const add = async fields =>
  (
    await author
      .post('/api/posts')
      .send({ ...post, ...fields })
      .expect(201)
  ).body;
const setDraft = (agent, id, isDraft) => agent.put(`/api/posts/${id}/visibility`).send({ isDraft });

test('nobody but the author sees a draft, not even an organizer', async () => {
  const { id } = await add({ isDraft: 'true' });
  for (const agent of [request(app), member, organizer]) {
    await agent.get(`/api/posts/${id}`).expect(404);
    expect((await agent.get(`/api/posts?author=${mali._id}`)).body).toEqual([]);
  }
  expect((await author.get(`/api/posts/${id}`).expect(200)).body).toMatchObject({
    isDraft: true,
    publishedAt: null,
  });
  expect((await author.get('/api/posts')).body).toEqual([]);
  expect((await author.get('/api/posts/mine')).body.map(item => item.id)).toEqual([id]);
  await request(app).get('/api/posts/mine').expect(401);
  expect(await describePage(`/blog/${id}`, 'https://example.com')).toMatchObject({ status: 404 });
  expect(await createSitemap('https://example.com')).not.toContain(id);
  await member.post(`/api/posts/${id}/reports`).send({ reason }).expect(404);
  await organizer.put(`/api/posts/${id}/removal`).send({ reason }).expect(404);
});

test('a draft that is published gets that date, and keeps it', async () => {
  const { id } = await add({ isDraft: true });
  const { id: other } = await add({});
  const { body } = await setDraft(author, id, false).expect(200);
  expect(body.publishedAt).not.toBeNull();
  // Written first, but published last.
  expect((await request(app).get('/api/posts')).body.map(item => item.id)).toEqual([id, other]);

  await setDraft(author, id, true).expect(200);
  await request(app).get(`/api/posts/${id}`).expect(404);
  expect((await setDraft(author, id, false).expect(200)).body.publishedAt).toBe(body.publishedAt);
});

test('editing leaves a draft a draft, unless the author says otherwise', async () => {
  const { id } = await add({ isDraft: true });
  const edit = fields => author.put(`/api/posts/${id}`).send({ ...post, ...fields });
  expect((await edit({ title: 'Better' }).expect(200)).body).toMatchObject({
    title: 'Better',
    isDraft: true,
  });
  expect((await edit({ isDraft: 'false' }).expect(200)).body.isDraft).toBe(false);
});

test('only the author chooses, and only between published and draft', async () => {
  const { id } = await add({});
  await setDraft(request(app), id, true).expect(401);
  await setDraft(member, id, true).expect(404);
  await setDraft(organizer, id, true).expect(404);
  await setDraft(author, id, 'maybe').expect(400);
  await request(app).get(`/api/posts/${id}`).expect(200);
});

test('the pictures of a draft are hidden too', async () => {
  const { url } = (
    await author.post('/api/images').set('Content-Type', 'image/png').send(Buffer.from('x')).expect(201)
  ).body;
  const { id } = await add({ coverImageUrl: url, isDraft: true });
  await request(app).get(url).expect(404);
  await author.get(url).expect(200);
  await setDraft(author, id, false).expect(200);
  await request(app).get(url).expect(200);
});

test('publishing does not bring back what was taken down', async () => {
  const { id } = await add({});
  await organizer.put(`/api/posts/${id}/removal`).send({ reason }).expect(200);
  await setDraft(author, id, true).expect(200);
  await setDraft(author, id, false).expect(200);
  await request(app).get(`/api/posts/${id}`).expect(404);
});

test('making something a draft does not get rid of its reports', async () => {
  const { id } = await add({});
  await member.post(`/api/posts/${id}/reports`).send({ reason }).expect(204);
  await setDraft(author, id, true).expect(200);
  expect((await organizer.get('/api/reports')).body).toEqual([]);
  await setDraft(author, id, false).expect(200);
  expect((await organizer.get('/api/reports')).body).toHaveLength(1);
});

test('someone who is blocked can hide their work, but not publish it', async () => {
  const { id } = await add({});
  await organizer.put(`/api/members/${mali._id}/block`).send({ reason }).expect(200);
  await setDraft(author, id, true).expect(200);
  await setDraft(author, id, false).expect(403);
});

test('records from before there were drafts are public, on the date they were added', async () => {
  const createdAt = new Date('2026-01-02');
  const { insertedId } = await mongoose.connection.db
    .collection('posts')
    .insertOne({ ...post, author: new mongoose.Types.ObjectId(mali._id), authorName: 'Mali', createdAt });
  const { body } = await request(app).get('/api/posts').expect(200);
  expect(body[0]).toMatchObject({ id: String(insertedId), publishedAt: createdAt.toISOString() });
  // Reading it changes nothing in the database.
  expect(await Post.findById(insertedId).lean()).not.toHaveProperty('publishedAt');
});

test('projects and events can be drafts too', async () => {
  const project = { title: 'Bus board', technologies: 'Python', description: 'Shows buses', isDraft: 'true' };
  const { body } = await author.post('/api/projects').send(project).expect(201);
  await request(app).get(`/api/projects/${body.id}`).expect(404);
  const event = {
    title: 'Meetup',
    startsAt: '2099-01-12T20:00',
    endsAt: '2099-01-12T22:00',
    timeZone: 'Asia/Tokyo',
    location: 'Tokyo',
    description: 'Talks',
    isDraft: 'true',
  };
  await author.post('/api/events').send(event).expect(201);
  expect((await request(app).get('/api/events')).body).toEqual([]);
});

test('deleting an account also deletes its drafts, and keeps what is published', async () => {
  const { url } = (
    await author.post('/api/images').set('Content-Type', 'image/png').send(Buffer.from('x')).expect(201)
  ).body;
  await add({ title: 'Draft', coverImageUrl: url, isDraft: true });
  await add({ title: 'Published' });
  await author.delete('/api/account').expect(204);
  expect((await Post.find()).map(({ title }) => title)).toEqual(['Published']);
  await organizer.get(url).expect(404);
});
