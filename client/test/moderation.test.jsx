import { screen, waitFor } from '@testing-library/react';
import { expect, test } from 'vitest';
import { event, fakeServer, kenji, mali, openPage, post, project } from './helpers.jsx';

const organizer = { id: 'u9', displayName: 'Ana Sample', avatarUrl: '', isOrganizer: true };
const removal = { removedAt: '2026-12-31T10:00:00Z', removedBy: 'u9', reason: 'An advertisement' };
const removedPost = { ...post, removal };

test('an organizer takes down a post and says why', async () => {
  const changes = fakeServer({ user: organizer, 'PUT /posts/p1/removal': removedPost });
  const { user, address } = openPage('/blog/p1');
  await user.click(await screen.findByRole('link', { name: 'Take down post' }));
  expect(await screen.findByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/blog/p1');
  await user.type(screen.getByLabelText('Reason'), 'An advertisement');
  await user.click(screen.getByRole('button', { name: 'Take down' }));
  await waitFor(() => expect(address()).toBe('/blog/p1'));
  expect(changes).toEqual([{ key: 'PUT /posts/p1/removal', body: { reason: 'An advertisement' } }]);
});

test('an organizer puts it back', async () => {
  const changes = fakeServer({ user: organizer, 'GET /posts/p1': removedPost });
  const { user, address } = openPage('/blog/p1');
  await user.click(await screen.findByRole('button', { name: 'Put back' }));
  await waitFor(() => expect(changes.map(change => change.key)).toEqual(['DELETE /posts/p1/removal']));
  expect(address()).toBe('/blog/p1');
  expect(screen.queryByRole('link', { name: 'Take down post' })).toBeNull();
});

test('the author reads why, and can not put it back', async () => {
  fakeServer({ user: mali, 'GET /posts/p1': removedPost, 'GET /posts/mine': [removedPost] });
  const { user } = openPage('/account');
  expect(await screen.findByText(/^Post, taken down on .* Reason: An advertisement$/)).toBeVisible();
  await user.click(screen.getByRole('link', { name: 'First post' }));
  expect(await screen.findByText('Reason: An advertisement')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Put back' })).toBeNull();
});

test.each([
  ['/projects/j1', 'project', project],
  ['/events/v1', 'event', event],
])('%s can be taken down too, but only by an organizer', async (address, kind, item) => {
  fakeServer({ user: organizer });
  const { unmount } = openPage(address);
  expect(await screen.findByRole('link', { name: `Take down ${kind}` })).toBeVisible();
  unmount();
  fakeServer({ user: mali });
  openPage(address);
  expect(await screen.findByRole('heading', { name: item.title, level: 1 })).toBeVisible();
  expect(screen.queryByRole('link', { name: `Take down ${kind}` })).toBeNull();
});

test('members can not open the page for taking something down', async () => {
  fakeServer({ user: kenji });
  openPage('/blog/p1/take-down');
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('an organizer finds what was taken down on the Organizer page', async () => {
  fakeServer({ user: organizer, 'GET /posts/removed': [removedPost] });
  const { user } = openPage('/');
  await user.click(await screen.findByRole('link', { name: 'Organizer' }));
  expect(await screen.findByRole('link', { name: 'First post' })).toHaveAttribute('href', '/blog/p1');
  expect(screen.getByText('Nobody is blocked.')).toBeVisible();
});

test('members have no Organizer page', async () => {
  fakeServer({ user: kenji });
  openPage('/organizer');
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Organizer' })).toBeNull();
});
