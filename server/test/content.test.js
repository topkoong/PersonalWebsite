import request from 'supertest';
import { expect, test } from 'vitest';
import { Post } from '../src/models/Post.js';
import { app, kenji, mali, post, profile, signInAs, useTestDatabase } from './helpers.js';

useTestDatabase();

const project = { title: 'Bus board', technologies: 'Python, Raspberry Pi', description: 'Shows buses' };

test.each([
  ['post', '/api/posts'],
  ['put', '/api/projects/5a5a5a5a5a5a5a5a5a5a0401'],
  ['delete', '/api/posts/5a5a5a5a5a5a5a5a5a5a0301'],
])('%s %s needs a sign-in', async (method, path) => {
  await request(app)[method](path).send(post).expect(401);
});

test('a post can be added, read, edited and deleted', async () => {
  const agent = await signInAs(mali);
  const { body: created } = await agent.post('/api/posts').send(post).expect(201);
  await agent
    .put(`/api/posts/${created.id}`)
    .send({ ...post, title: 'Changed' })
    .expect(200);

  const { body: read } = await request(app).get(`/api/posts/${created.id}`).expect(200);
  expect(read).toMatchObject({ title: 'Changed', createdAt: created.createdAt });
  expect(read).not.toHaveProperty('_id');
  expect(read).not.toHaveProperty('__v');

  await agent.delete(`/api/posts/${created.id}`).expect(204);
  await request(app).get(`/api/posts/${created.id}`).expect(404);
});

test('technologies are stored as a list', async () => {
  const agent = await signInAs(mali);
  const { body } = await agent.post('/api/projects').send(project).expect(201);
  expect(body.technologies).toEqual(['Python', 'Raspberry Pi']);
});

test('the author comes from the account, and lists can be narrowed to one person', async () => {
  const agent = await signInAs(mali);
  await agent.put('/api/profile').send(profile).expect(200);
  await agent.post('/api/posts').send(post).expect(201);
  const other = await signInAs(kenji);
  await other
    .post('/api/posts')
    .send({ ...post, title: 'Theirs', authorName: 'Somebody else' })
    .expect(201);

  const { body: all } = await request(app).get('/api/posts').expect(200);
  expect(all.map(item => item.title)).toEqual(['Theirs', 'Hello']);
  expect(all[0].authorName).toBe(kenji.displayName);
  expect(all[1].author).toEqual({
    id: mali._id,
    displayName: mali.displayName,
    avatarUrl: mali.avatarUrl,
    handle: 'top',
  });

  const { body: malis } = await request(app).get(`/api/posts?author=${mali._id}`).expect(200);
  expect(malis.map(item => item.title)).toEqual(['Hello']);
});

test("nobody can change someone else's post", async () => {
  const theirs = await Post.create({ ...post, author: kenji._id, authorName: kenji.displayName });
  const agent = await signInAs(mali);
  await agent.put(`/api/posts/${theirs.id}`).send(post).expect(404);
  await agent.delete(`/api/posts/${theirs.id}`).expect(404);
  expect(await Post.countDocuments()).toBe(1);
});

test('missing fields are reported by name', async () => {
  const agent = await signInAs(mali);
  const { body } = await agent.post('/api/projects').send({ title: 'Only a title' }).expect(400);
  expect(body.fields).toEqual({
    description: 'Description is required',
    technologies: 'Add at least one technology',
  });
});

test('odd ids and unknown addresses are not found', async () => {
  await request(app).get('/api/posts/not-an-id').expect(404);
  await request(app).get('/api/nothing-here').expect(404);
});

test('a body that is not JSON is refused with a message', async () => {
  const agent = await signInAs(mali);
  const answer = await agent.post('/api/posts').set('Content-Type', 'application/json').send('{oops');
  expect(answer.status).toBe(400);
  expect(answer.body.message).toBeTruthy();
});
