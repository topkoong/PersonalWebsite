import { screen, waitFor } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { fakeServer, mali, openPage, profile } from './helpers.jsx';

const heading = name => screen.findByRole('heading', { name, level: 1 });

test('someone new is invited to create a profile', async () => {
  const changes = fakeServer({ user: mali, 'GET /profile': null, 'PUT /profile': profile });
  const { user, address } = openPage('/dashboard');
  await user.click(await screen.findByRole('link', { name: 'Create your profile' }));
  await user.type(await screen.findByLabelText('Handle'), 'mali');
  await user.selectOptions(screen.getByLabelText('Status'), 'Developer');
  await user.type(screen.getByLabelText('Twitter (optional)'), 'https://example.com/t');
  await user.click(screen.getByRole('button', { name: 'Save profile' }));
  await waitFor(() => expect(address()).toBe('/dashboard'));
  expect(changes[0].body).toMatchObject({
    handle: 'mali',
    status: 'Developer',
    socialLinks: { twitter: 'https://example.com/t', facebook: '' },
  });
});

test('a status that is no longer offered is kept', async () => {
  fakeServer({ user: mali, 'GET /profile': { ...profile, status: 'Wizard' } });
  openPage('/dashboard/profile');
  expect(await screen.findByLabelText('Status')).toHaveValue('Wizard');
});

test('experience and education are added from the dashboard', async () => {
  const changes = fakeServer({ user: mali, 'POST /profile/education': profile });
  const { user, address } = openPage('/dashboard');
  await user.click(await screen.findByRole('link', { name: 'Add education' }));
  expect(await heading('Add education')).toBeVisible();
  await user.type(screen.getByLabelText('Field of study'), 'CS');
  await user.click(screen.getByRole('button', { name: 'Add education' }));
  await waitFor(() => expect(address()).toBe('/dashboard'));
  expect(changes[0]).toMatchObject({ key: 'POST /profile/education', body: { fieldOfStudy: 'CS' } });
});

test('entries, the account and the session can be removed', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  const changes = fakeServer({ user: mali });
  const { user, address } = openPage('/dashboard');
  await user.click(await screen.findByRole('button', { name: 'Delete Engineer, Acme' }));
  await waitFor(() => expect(changes).toHaveLength(1));
  await user.click(await screen.findByRole('button', { name: 'Delete my account' }));
  await waitFor(() => expect(address()).toBe('/'));
  await user.click(screen.getByRole('button', { name: 'Sign out' }));
  await waitFor(() => expect(changes).toHaveLength(3));
  expect(changes.map(change => change.key)).toEqual([
    'DELETE /profile/experience/e1',
    'DELETE /account',
    'DELETE /session',
  ]);
});
