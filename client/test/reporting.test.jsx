import { screen, waitFor } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fakeServer, kenji, mali, openPage, post, profile, project } from './helpers.jsx';

const organizer = { id: 'u9', displayName: 'Ana Sample', avatarUrl: '', isOrganizer: true };
const block = { blockedAt: '2026-12-31T10:00:00Z', blockedBy: 'u9', reason: 'Kept advertising' };
const sent = { status: 204, body: undefined };

test('a member reports a post and is thanked', async () => {
  const changes = fakeServer({ user: kenji, 'POST /posts/p1/reports': sent });
  const { user, address } = openPage('/blog/p1');
  await user.click(await screen.findByRole('link', { name: 'Report post' }));
  await user.type(await screen.findByLabelText('What is wrong with it?'), 'Spam');
  await user.click(screen.getByRole('button', { name: 'Send report' }));
  expect(await screen.findByRole('heading', { name: 'Thank you' })).toBeVisible();
  expect(changes).toEqual([{ key: 'POST /posts/p1/reports', body: { reason: 'Spam' } }]);
  await user.click(screen.getByRole('link', { name: 'Go back' }));
  await waitFor(() => expect(address()).toBe('/blog/p1'));
});

test.each([
  ['a visitor', null],
  ['its author', mali],
  ['an organizer', organizer],
])('%s sees no button to report', async (who, person) => {
  fakeServer({ user: person });
  openPage('/blog/p1');
  expect(await screen.findByRole('heading', { name: post.title, level: 1 })).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Report post' })).toBeNull();
});

test('an organizer reads the reports for each item together, and dismisses them', async () => {
  const reports = [
    { id: 'r1', kind: 'Post', item: post, reporterName: 'Kenji Sample', reason: 'Spam' },
    { id: 'r2', kind: 'Project', item: project, reporterName: 'Leo Sample', reason: 'Copied' },
    { id: 'r3', kind: 'Post', item: post, reporterName: 'Leo Sample', reason: 'An advertisement' },
  ];
  const changes = fakeServer({ user: organizer, 'GET /reports': reports });
  const { user } = openPage('/organizer');
  expect(await screen.findByText('Kenji Sample: Spam')).toBeVisible();
  expect(screen.getByText('Leo Sample: An advertisement')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Bus board' })).toHaveAttribute('href', '/projects/j1');
  await user.click(screen.getByRole('button', { name: 'Dismiss reports about First post' }));
  await waitFor(() => expect(changes.map(change => change.key)).toEqual(['DELETE /posts/p1/reports']));
});

test('an organizer blocks a member and says why', async () => {
  const changes = fakeServer({
    user: organizer,
    'GET /profiles/u1': profile,
    'PUT /members/u1/block': mali,
  });
  const { user, address } = openPage('/profiles/mali');
  await user.click(await screen.findByRole('link', { name: 'Block member' }));
  await user.type(await screen.findByLabelText('Reason'), 'Kept advertising');
  await user.click(screen.getByRole('button', { name: 'Block' }));
  await waitFor(() => expect(address()).toBe('/profiles/u1'));
  expect(changes).toEqual([{ key: 'PUT /members/u1/block', body: { reason: 'Kept advertising' } }]);
});

test('an organizer finds a blocked member on the Organizer page and unblocks them', async () => {
  const blocked = { ...mali, block };
  const changes = fakeServer({
    user: organizer,
    'GET /members/blocked': [blocked],
    'GET /profiles/u1': { ...profile, user: blocked },
  });
  const { user } = openPage('/organizer');
  await user.click(await screen.findByRole('link', { name: 'Mali Sample' }));
  // Both pages show the reason, so wait for the profile before looking for it.
  await screen.findByRole('heading', { name: 'Mali Sample', level: 1 });
  expect(screen.getByText('Reason: Kept advertising')).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Block member' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Unblock' }));
  await waitFor(() => expect(changes.map(change => change.key)).toEqual(['DELETE /members/u1/block']));
});

test('members see no button to block someone', async () => {
  fakeServer({ user: kenji });
  openPage('/profiles/mali');
  expect(await screen.findByRole('heading', { name: 'Mali Sample', level: 1 })).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Block member' })).toBeNull();
});

test('a blocked member reads why, and can not open a form', async () => {
  fakeServer({ user: { ...mali, block } });
  const { address } = openPage('/blog/new');
  expect(await screen.findByText('Reason: Kept advertising')).toBeVisible();
  expect(address()).toBe('/account');
  for (const name of ['Edit profile', 'Add an event', 'Add experience']) {
    expect(screen.queryByRole('link', { name })).toBeNull();
  }
  expect(screen.queryByRole('button', { name: 'Delete my account' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Unblock' })).toBeNull();
});

test('a blocked author can still delete, but not edit', async () => {
  fakeServer({ user: { ...mali, block } });
  openPage('/blog/p1');
  expect(await screen.findByRole('button', { name: 'Delete post' })).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Edit post' })).toBeNull();
});
