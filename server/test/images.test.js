import request from 'supertest';
import { expect, test } from 'vitest';
import { Image } from '../src/models/Image.js';
import { app, kenji, mali, post, signInAs, useTestDatabase } from './helpers.js';

useTestDatabase();

const file = Buffer.from('not really a picture');
const upload = (agent, type = 'image/png', data = file) =>
  agent.post('/api/images').set('Content-Type', type).send(data);

test('only signed-in people can upload, and only pictures', async () => {
  await upload(request(app)).expect(401);
  const agent = await signInAs(mali);
  await upload(agent, 'image/svg+xml').expect(415);
  await upload(agent, 'image/png', Buffer.alloc(3 * 1024 * 1024 + 1)).expect(413);
  expect(await Image.countDocuments()).toBe(0);
});

test('a picture is shown exactly as it was uploaded', async () => {
  const { url } = (await upload(await signInAs(mali)).expect(201)).body;
  const shown = await request(app).get(url).expect(200).expect('content-type', 'image/png');
  expect(shown.body).toEqual(file);
  expect(shown.headers['cache-control']).toContain('immutable');
  await request(app).get('/api/images/5a5a5a5a5a5a5a5a5a5aaaaa').expect(404);
});

test('a post only accepts pictures from this site', async () => {
  const agent = await signInAs(mali);
  await agent
    .post('/api/posts')
    .send({ ...post, coverImageUrl: 'https://example.com/x.png' })
    .expect(400);
});

test('pictures disappear when their post stops using them', async () => {
  const agent = await signInAs(mali);
  const cover = (await upload(agent)).body.url;
  const inText = (await upload(agent)).body.url;
  const { body: created } = await agent
    .post('/api/posts')
    .send({ ...post, coverImageUrl: cover })
    .expect(201);

  const edited = { ...post, body: `<img src="${inText}">` };
  await agent.put(`/api/posts/${created.id}`).send(edited).expect(200);
  await request(app).get(cover).expect(404);
  await request(app).get(inText).expect(200);

  await agent.delete(`/api/posts/${created.id}`).expect(204);
  expect(await Image.countDocuments()).toBe(0);
});

test("deleting a post never deletes someone else's picture", async () => {
  const { url } = (await upload(await signInAs(kenji))).body;
  const agent = await signInAs(mali);
  const { body: created } = await agent
    .post('/api/posts')
    .send({ ...post, coverImageUrl: url })
    .expect(201);
  await agent.delete(`/api/posts/${created.id}`).expect(204);
  await request(app).get(url).expect(200);
});
