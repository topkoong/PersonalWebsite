import { fireEvent, screen, waitFor } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { event, fakeServer, kenji, mali, openPage, post, project } from './helpers.jsx';

const heading = name => screen.findByRole('heading', { name, level: 1 });
const picture = (type = 'image/png') => new File(['x'], 'x.png', { type });

test.each(['/blog/new', '/projects/new', '/events/new', '/dashboard', '/dashboard/profile'])(
  '%s sends visitors to the sign-in page',
  async address => {
    fakeServer({ sampleUsers: [{ id: 'u1', displayName: 'Mali Sample' }] });
    openPage(address);
    expect(await heading('Sign in')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Continue as Mali Sample' })).toHaveAttribute(
      'href',
      '/auth/dev/u1'
    );
  }
);

test('the sign-in page offers Google when it is set up, and says so when nothing is', async () => {
  fakeServer({ signInUrl: '/auth/google' });
  const { user } = openPage('/sign-in');
  expect(await screen.findByRole('link', { name: 'Continue with Google' })).toBeVisible();
  fakeServer({ signInUrl: null });
  await user.click(screen.getByRole('link', { name: 'About' }));
  await user.click(await screen.findByRole('link', { name: 'Sign in' }));
  expect(await heading('Sign in')).toBeVisible();
});

test('a project is published with a picture, then opened', async () => {
  const changes = fakeServer({
    user: mali,
    'POST /images': { status: 201, body: { url: '/api/images/i1' } },
    'POST /projects': { status: 201, body: project },
  });
  const { user, address } = openPage('/projects/new');
  await user.type(await screen.findByLabelText('Title'), 'Bus board');
  await user.type(screen.getByLabelText('Built with'), 'Python');
  await user.type(screen.getByLabelText('Description'), 'Shows buses');
  await user.upload(screen.getByLabelText('Picture (optional)'), picture());
  await user.type(await screen.findByLabelText(/What the picture shows/), 'A board');
  await user.click(screen.getByRole('button', { name: 'Publish project' }));

  await waitFor(() => expect(address()).toBe('/projects/j1'));
  expect(changes.at(-1)).toEqual({
    key: 'POST /projects',
    body: {
      title: 'Bus board',
      technologies: 'Python',
      description: 'Shows buses',
      coverImageUrl: '/api/images/i1',
      coverImageAlt: 'A board',
    },
  });
});

test('a picture can be removed, and one that is too large is refused', async () => {
  fakeServer({ user: kenji, 'GET /projects/j1': { ...project, coverImageUrl: '/api/images/i1' } });
  const { user } = openPage('/projects/j1/edit');
  await user.click(await screen.findByRole('button', { name: 'Remove picture' }));
  expect(screen.queryByRole('button', { name: 'Remove picture' })).toBeNull();
  const large = picture();
  Object.defineProperty(large, 'size', { value: 4 * 1024 * 1024 });
  await user.upload(screen.getByLabelText('Picture (optional)'), large);
  expect(await screen.findByText('Choose a picture smaller than 3 MB')).toBeVisible();
});

test("the server's messages appear beside the fields, and the text stays", async () => {
  const body = {
    message: 'Please check the highlighted fields',
    fields: { technologies: 'Add at least one technology' },
  };
  fakeServer({ user: mali, 'POST /projects': { status: 400, body } });
  const { user } = openPage('/projects/new');
  await user.type(await screen.findByLabelText('Title'), 'Kept');
  await user.click(screen.getByRole('button', { name: 'Publish project' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(body.message);
  expect(screen.getByLabelText('Built with')).toBeInvalid();
  expect(screen.getByLabelText('Built with')).toHaveAccessibleDescription('Add at least one technology');
  expect(screen.getByLabelText('Title')).toHaveValue('Kept');
});

test("nobody can open the edit form of someone else's post", async () => {
  fakeServer({ user: kenji });
  openPage('/blog/p1/edit');
  expect(await heading('Page not found')).toBeVisible();
});

test('a post opens in the editor, can be formatted, and is saved as HTML', async () => {
  const changes = fakeServer({
    user: mali,
    'PUT /posts/p1': post,
    'POST /images': { status: 201, body: { url: '/api/images/i2' } },
  });
  const { user, address } = openPage('/blog/p1/edit');
  expect(await screen.findByText('2 words', {}, { timeout: 5000 })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Heading' }));
  const pressed = { name: 'Heading', pressed: true };
  expect(await screen.findByRole('button', pressed)).toBeVisible();
  await user.upload(screen.getByLabelText('Add a picture to the text'), picture());
  await waitFor(() => expect(changes.map(change => change.key)).toContain('POST /images'));
  await waitFor(() => expect(document.querySelector('input[name="body"]').value).toContain('/api/images/i2'));
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(address()).toBe('/blog/p1'));
  expect(changes.at(-1).body.body).toMatch(/<h2>Hello <strong>there<\/strong><\/h2>/);
});

test('deleting asks first', async () => {
  const changes = fakeServer({ user: mali });
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const { user, address } = openPage('/blog/p1');
  await user.click(await screen.findByRole('button', { name: 'Delete post' }));
  expect(changes).toEqual([]);
  confirm.mockReturnValue(true);
  await user.click(screen.getByRole('button', { name: 'Delete post' }));
  await waitFor(() => expect(address()).toBe('/blog'));
  expect(changes).toEqual([{ key: 'DELETE /posts/p1', body: undefined }]);
});

test('a new event is sent with the time on the clock and its time zone', async () => {
  const changes = fakeServer({ user: mali, 'POST /events': { status: 201, body: event } });
  const { user, address } = openPage('/events/new');
  await user.type(await screen.findByLabelText('Title'), 'Robot night');
  fireEvent.change(screen.getByLabelText('Starts'), { target: { value: '2099-01-12T20:00' } });
  fireEvent.change(screen.getByLabelText('Ends'), { target: { value: '2099-01-12T22:00' } });
  await user.selectOptions(screen.getByLabelText(/Time zone/), 'Asia/Tokyo');
  await user.type(screen.getByLabelText(/Location/), 'Tokyo');
  await user.type(screen.getByLabelText('Description'), 'Bring a robot');
  await user.click(screen.getByRole('button', { name: 'Publish event' }));
  await waitFor(() => expect(address()).toBe('/events/v1'));
  expect(changes[0]).toEqual({
    key: 'POST /events',
    body: {
      title: 'Robot night',
      startsAt: '2099-01-12T20:00',
      endsAt: '2099-01-12T22:00',
      timeZone: 'Asia/Tokyo',
      location: 'Tokyo',
      signUpUrl: '',
      description: 'Bring a robot',
    },
  });
});

test("editing an event starts from the time on that place's clock", async () => {
  fakeServer({ user: kenji });
  const { user } = openPage('/events/v1');
  await user.click(await screen.findByRole('link', { name: 'Edit event' }));
  expect(await screen.findByLabelText('Starts')).toHaveValue('2099-01-12T20:00');
  expect(screen.getByLabelText(/Time zone/)).toHaveValue('Asia/Tokyo');
});
