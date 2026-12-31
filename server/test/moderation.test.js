// An organizer takes down what someone else published. Nothing is ever deleted.
import request from 'supertest';
import { beforeEach, expect, test } from 'vitest';
import { setOrganizer } from '../src/database/organizer.js';
import { Post } from '../src/models/Post.js';
import { User } from '../src/models/User.js';
import { describePage } from '../src/seo/describePage.js';
import { createSitemap } from '../src/seo/sitemap.js';
import { sampleUsers } from '../src/database/sampleData.js';
import { app, kenji, mali, post, signInAs, useTestDatabase } from './helpers.js';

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

const takeDown = agent => agent.put(`/api/posts/${id}/removal`).send({ reason });

test('visitors, members and authors can not take anything down or put it back', async () => {
  await takeDown(request(app)).expect(401);
  await takeDown(member).expect(403);
  await takeDown(author).expect(403);
  await takeDown(organizer).expect(200);
  await author.delete(`/api/posts/${id}/removal`).expect(403);
  expect((await Post.findById(id)).removal.reason).toBe(reason);
});

test('the post disappears for everyone but its author and organizers', async () => {
  const { updatedAt } = await Post.findById(id);
  await takeDown(organizer).expect(200);

  for (const agent of [request(app), member]) {
    await agent.get(`/api/posts/${id}`).expect(404);
    expect((await agent.get('/api/posts')).body).toEqual([]);
    expect((await agent.get(`/api/posts?author=${mali._id}`)).body).toEqual([]);
  }
  for (const agent of [author, organizer]) {
    const { body } = await agent.get(`/api/posts/${id}`).expect(200);
    expect(body.removal.reason).toBe(reason);
  }
  const page = await describePage(`/blog/${id}`, 'https://example.com');
  expect(page).toMatchObject({ status: 404, isPrivate: true });
  expect(await createSitemap('https://example.com')).not.toContain(id);
  // Taking something down is not an edit by the author.
  expect((await Post.findById(id)).updatedAt).toEqual(updatedAt);
});

test('putting it back makes it public again, unchanged', async () => {
  await takeDown(organizer).expect(200);
  await organizer.delete(`/api/posts/${id}/removal`).expect(200);
  const { body } = await request(app).get(`/api/posts/${id}`).expect(200);
  expect(body).toMatchObject(post);
  expect(body).not.toHaveProperty('removal');
});

test('the author can not put it back by editing it', async () => {
  await takeDown(organizer).expect(200);
  await author
    .put(`/api/posts/${id}`)
    .send({ ...post, title: 'Edited', removal: null })
    .expect(200);
  await request(app).get(`/api/posts/${id}`).expect(404);
});

test('a reason is needed, and the post must exist', async () => {
  const { body } = await organizer.put(`/api/posts/${id}/removal`).send({ reason: ' ' }).expect(400);
  expect(body.fields.reason).toBe('Say why, so that the author knows');
  await organizer.put('/api/posts/5a5a5a5a5a5a5a5a5a5a0399/removal').send({ reason }).expect(404);
});

test('only organizers list what was taken down, and authors find it among their own work', async () => {
  await takeDown(organizer).expect(200);
  const { body: removed } = await organizer.get('/api/posts/removed').expect(200);
  expect(removed.map(item => item.title)).toEqual([post.title]);
  await author.get('/api/posts/removed').expect(403);
  const { body: own } = await author.get('/api/posts/mine').expect(200);
  expect(own[0].removal.reason).toBe(reason);
  expect((await member.get('/api/posts/mine')).body).toEqual([]);
  await request(app).get('/api/posts/removed').expect(401);
});

test('its pictures are hidden with it, also ones added later, and come back with it', async () => {
  const upload = async () =>
    (await author.post('/api/images').set('Content-Type', 'image/png').send(Buffer.from('x'))).body.url;
  const [first, second] = [await upload(), await upload()];
  await author
    .put(`/api/posts/${id}`)
    .send({ ...post, coverImageUrl: first })
    .expect(200);
  await takeDown(organizer).expect(200);
  await request(app).get(first).expect(404);
  await member.get(first).expect(404);
  await author.get(first).expect(200).expect('cache-control', 'private, no-store');
  await organizer.get(first).expect(200);

  await author
    .put(`/api/posts/${id}`)
    .send({ ...post, coverImageUrl: first, body: `<img src="${second}">` })
    .expect(200);
  await request(app).get(second).expect(404);
  await organizer.delete(`/api/posts/${id}/removal`).expect(200);
  await request(app).get(first).expect(200);
  await request(app).get(second).expect(200);
});

test('projects and events work the same way', async () => {
  const project = { title: 'Bus board', technologies: 'Python', description: 'Shows buses' };
  const { body: created } = await author.post('/api/projects').send(project).expect(201);
  await organizer.put(`/api/projects/${created.id}/removal`).send({ reason }).expect(200);
  await request(app).get(`/api/projects/${created.id}`).expect(404);

  const event = {
    title: 'Meetup',
    startsAt: '2099-01-12T20:00',
    endsAt: '2099-01-12T22:00',
    timeZone: 'Asia/Tokyo',
    location: 'Tokyo',
    description: 'Talks',
  };
  const { body: meetup } = await author.post('/api/events').send(event).expect(201);
  await organizer.put(`/api/events/${meetup.id}/removal`).send({ reason }).expect(200);
  expect((await request(app).get('/api/events')).body).toEqual([]);
});

test('only the command makes someone an organizer, and it can take the right away', async () => {
  await member
    .put('/api/profile')
    .send({ handle: 'kenji', status: 'Developer', skills: 'x', isOrganizer: true })
    .expect(200);
  expect((await User.findById(kenji._id)).isOrganizer).toBe(false);
  await setOrganizer(ana._id, false);
  await takeDown(organizer).expect(403);
  expect(await setOrganizer('nobody', true)).toBeNull();
});
