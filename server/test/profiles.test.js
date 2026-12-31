import request from 'supertest';
import { expect, test } from 'vitest';
import { Profile } from '../src/models/Profile.js';
import { app, kenji, mali, post, profile, signInAs, useTestDatabase } from './helpers.js';

useTestDatabase();

const job = { title: 'Engineer', company: 'Acme', startDate: '2020-01-01', endDate: '' };

test('your own profile needs a sign-in', async () => {
  await request(app).get('/api/profile').expect(401);
  await request(app).delete('/api/account').expect(401);
});

test('a profile is created, then edited, and shown publicly', async () => {
  const agent = await signInAs(mali);
  expect((await agent.get('/api/profile')).body).toBeNull();
  const { body } = await agent.put('/api/profile').send(profile).expect(200);
  expect(body.skills).toEqual(['React', 'Node']);
  await agent
    .put('/api/profile')
    .send({ ...profile, status: 'Manager' })
    .expect(200);

  const { body: shown } = await request(app).get('/api/profiles/top').expect(200);
  expect(shown).toMatchObject({ status: 'Manager', user: { displayName: mali.displayName } });
  const { body: list } = await request(app).get('/api/profiles').expect(200);
  expect(list.map(({ handle }) => handle)).toEqual(['top']);
});

test('a person without a profile still has a public page', async () => {
  const agent = await signInAs(mali);
  await agent.post('/api/posts').send(post).expect(201);
  const { body } = await request(app).get(`/api/profiles/${mali._id}`).expect(200);
  expect(body).toMatchObject({ user: { displayName: mali.displayName }, skills: [] });

  await agent.put('/api/profile').send(profile).expect(200);
  expect((await request(app).get(`/api/profiles/${mali._id}`)).body.handle).toBe('top');
  await request(app).get('/api/profiles/5a5a5a5a5a5a5a5a5a5aaaaa').expect(404);
  await request(app).get('/api/profiles/nobody').expect(404);
});

test('unsafe links and taken handles are refused', async () => {
  const agent = await signInAs(mali);
  const unsafe = await agent.put('/api/profile').send({ ...profile, websiteUrl: 'javascript:alert(1)' });
  expect(unsafe.status).toBe(400);
  expect(unsafe.body.fields).toHaveProperty('websiteUrl');

  await Profile.create({ handle: 'top', status: 'x', skills: ['x'], user: kenji._id });
  const taken = await agent.put('/api/profile').send(profile).expect(400);
  expect(taken.body.fields.handle).toBe('That handle is taken');
});

test('experience is kept newest first, and removed one at a time', async () => {
  const agent = await signInAs(mali);
  await agent.post('/api/profile/experience').send(job).expect(409);
  await agent.delete('/api/profile/experience/5a5a5a5a5a5a5a5a5a5aaaaa').expect(404);
  await agent.put('/api/profile').send(profile).expect(200);

  await agent.post('/api/profile/experience').send(job).expect(201);
  const newer = { ...job, company: 'Newer', startDate: '2022-01-01', endDate: '2023-01-01' };
  const { body } = await agent.post('/api/profile/experience').send(newer).expect(201);
  expect(body.experience.map(item => item.company)).toEqual(['Newer', 'Acme']);
  expect(body.experience[1].endDate).toBeNull();

  const left = await agent.delete(`/api/profile/experience/${body.experience[0].id}`).expect(200);
  expect(left.body.experience.map(item => item.company)).toEqual(['Acme']);
});

test('dates must be there and in order', async () => {
  const agent = await signInAs(mali);
  const backwards = await agent.post('/api/profile/experience').send({ ...job, endDate: '2019-01-01' });
  expect(backwards.body.fields).toEqual({ endDate: 'The end date is before the start date' });
  const study = { school: 'SU', degree: 'MS', fieldOfStudy: 'CS', startDate: '' };
  const missing = await agent.post('/api/profile/education').send(study).expect(400);
  expect(missing.body.fields).toEqual({ startDate: 'Enter a start date' });
});
