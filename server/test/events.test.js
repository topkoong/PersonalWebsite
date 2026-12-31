import request from 'supertest';
import { expect, test } from 'vitest';
import { app, kenji, mali, signInAs, useTestDatabase } from './helpers.js';

useTestDatabase();

const event = {
  title: 'Robot night',
  startsAt: '2027-01-12T20:00',
  endsAt: '2027-01-12T22:00',
  timeZone: 'Asia/Tokyo',
  location: 'Tokyo',
  signUpUrl: '',
  description: 'Bring a robot',
};

test('the time on the clock is saved as the right moment', async () => {
  const agent = await signInAs(mali);
  const { body } = await agent.post('/api/events').send(event).expect(201);
  expect(body).toMatchObject({
    startsAt: '2027-01-12T11:00:00.000Z',
    endsAt: '2027-01-12T13:00:00.000Z',
    timeZone: 'Asia/Tokyo',
    authorName: mali.displayName,
  });

  // New York is on summer time in July, and not in January.
  const newYork = {
    ...event,
    timeZone: 'America/New_York',
    startsAt: '2027-07-12T20:00',
    endsAt: '2027-07-12T22:00',
  };
  const { body: summer } = await agent.put(`/api/events/${body.id}`).send(newYork).expect(200);
  expect(summer.startsAt).toBe('2027-07-13T00:00:00.000Z');
});

test.each([
  [{ endsAt: '2027-01-12T19:00' }, { endsAt: 'The end is before the start' }],
  [{ startsAt: '' }, { startsAt: 'Enter when it starts' }],
  [{ startsAt: '2027-02-31T10:00', endsAt: '2027-03-05T10:00' }, { startsAt: 'Enter when it starts' }],
  [{ timeZone: 'Mars/Base' }, { timeZone: 'Choose a time zone' }],
  [
    { location: '', description: '' },
    { location: 'Location is required', description: 'Description is required' },
  ],
])('an event with %j is refused', async (change, fields) => {
  const agent = await signInAs(mali);
  const { body } = await agent
    .post('/api/events')
    .send({ ...event, ...change })
    .expect(400);
  expect(body.fields).toEqual(fields);
});

test('only members add events, and only the author changes one', async () => {
  await request(app).post('/api/events').send(event).expect(401);
  const agent = await signInAs(mali);
  const { body } = await agent.post('/api/events').send(event).expect(201);
  const other = await signInAs(kenji);
  await other.put(`/api/events/${body.id}`).send(event).expect(404);
  await other.delete(`/api/events/${body.id}`).expect(404);
  await request(app).get(`/api/events/${body.id}`).expect(200);
});
