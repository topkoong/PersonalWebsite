import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { event, fakeServer, mali, openPage, post, project } from './helpers.jsx';

const draft = { ...project, author: mali, isDraft: true, publishedAt: null };

test('a new project can be saved as a draft', async () => {
  const changes = fakeServer({ user: mali, 'POST /projects': draft, 'GET /projects/j1': draft });
  const { user } = openPage('/projects/new');
  await user.type(await screen.findByLabelText('Title'), 'Bus board');
  await user.click(screen.getByRole('button', { name: 'Save as draft' }));
  expect(await screen.findByText('This project is a draft.')).toBeVisible();
  expect(changes[0]).toMatchObject({ key: 'POST /projects', body: { title: 'Bus board', isDraft: 'true' } });
});

test('publishing a new project sends no draft', async () => {
  const changes = fakeServer({ user: mali, 'POST /projects': project });
  const { user } = openPage('/projects/new');
  await user.click(await screen.findByRole('button', { name: 'Publish project' }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0].body).not.toHaveProperty('isDraft');
});

test('a draft is published from its own page', async () => {
  const changes = fakeServer({
    user: mali,
    'GET /projects/j1': draft,
    'PUT /projects/j1/visibility': project,
  });
  const { user, address } = openPage('/projects/j1');
  await user.click(await screen.findByRole('button', { name: 'Publish' }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0]).toEqual({ key: 'PUT /projects/j1/visibility', body: { isDraft: 'false' } });
  expect(address()).toBe('/projects/j1');
});

test('My account lists all your work, and hides or publishes it', async () => {
  const changes = fakeServer({
    user: mali,
    'GET /posts/mine': [post],
    'GET /projects/mine': [draft],
    'GET /events/mine': [event],
    'PUT /posts/p1/visibility': post,
  });
  const { user, address } = openPage('/account');
  const row = (await screen.findByRole('link', { name: 'First post' })).closest('li');
  expect(within(row).getByText('Post, published on December 30, 2026')).toBeVisible();
  expect(screen.getByText('Project, draft, only you can see it')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Publish: Bus board' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Robot night' })).toHaveAttribute('href', '/events/v1');
  await user.click(screen.getByRole('button', { name: 'Make it a draft: First post' }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0]).toEqual({ key: 'PUT /posts/p1/visibility', body: { isDraft: 'true' } });
  expect(address()).toBe('/account');
});

test('someone who is blocked can hide their work, but not publish it', async () => {
  const block = { blockedAt: '2026-12-31T10:00:00Z', blockedBy: 'u9', reason: 'Spam' };
  fakeServer({ user: { ...mali, block }, 'GET /posts/mine': [post], 'GET /projects/mine': [draft] });
  openPage('/account');
  expect(await screen.findByRole('button', { name: 'Make it a draft: First post' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Publish: Bus board' })).toBeNull();
});
