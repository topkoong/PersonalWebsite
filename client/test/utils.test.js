import { expect, test, vi } from 'vitest';
import { api, uploadImage } from '../src/api/client.js';
import { readForm } from '../src/data/actions.js';
import { fillPath } from '../src/data/paths.js';
import { describeJob, excerpt, formatDay, formatPeriod } from '../src/utils/format.js';
import { authorOf } from '../src/utils/stories.js';

test('dates keep the day they were saved with', () => {
  expect(formatDay('2026-12-30T00:00:00Z')).toBe('December 30, 2026');
  expect(formatPeriod({ startDate: '2018-08-01', endDate: '2022-05-01' })).toBe('Aug 2018 – May 2022');
});

test('an excerpt has no formatting and ends at a whole word', () => {
  expect(excerpt('<h2>One</h2><p>two <b>three</b></p>')).toBe('One two three');
  expect(excerpt('<p>one two three</p>', 9)).toBe('one two…');
  expect(excerpt('<p>unbreakable</p>', 5)).toBe('unbre…');
});

test('a job is described with what is known', () => {
  expect(describeJob({ status: 'Developer', company: 'Acme', location: 'Leeds' })).toBe(
    'Developer at Acme, Leeds'
  );
  expect(describeJob({ status: 'Student' })).toBe('Student');
});

test('an author links to their handle, then their id, then nothing', () => {
  const author = { id: 'u1', displayName: 'Mali' };
  expect(authorOf({ author: { ...author, handle: 'mali' } }).to).toBe('/profiles/mali');
  expect(authorOf({ author }).to).toBe('/profiles/u1');
  expect(authorOf({ author: null, authorName: 'Gone' })).toEqual({ name: 'Gone' });
});

test('addresses are filled in safely, and grouped fields are nested', () => {
  expect(fillPath('/posts/:id', { id: 'a/b' })).toBe('/posts/a%2Fb');
  const form = new FormData();
  form.set('title', 'x');
  form.set('socialLinks.twitter', 'y');
  expect(readForm(form)).toEqual({ title: 'x', socialLinks: { twitter: 'y' } });
});

test('a failed request becomes an error with a message', async () => {
  vi.stubGlobal('fetch', async () => new Response('<h1>Bad gateway</h1>', { status: 502 }));
  await expect(api.get('/posts')).rejects.toMatchObject({
    status: 502,
    message: expect.stringContaining('did not answer'),
  });
  await expect(uploadImage(new File(['x'], 'x.svg', { type: 'image/svg+xml' }))).rejects.toMatchObject({
    status: 415,
  });
});
