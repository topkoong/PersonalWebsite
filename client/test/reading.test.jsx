import { screen, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { organizer } from '../src/content.js';
import { event, fakeServer, kenji, openPage, post, profile, project } from './helpers.jsx';

const heading = name => screen.findByRole('heading', { name, level: 1 });

test('home shows the newest post, projects and people', async () => {
  const posts = Array.from({ length: 7 }, (_, index) => ({
    ...post,
    id: `p${index}`,
    title: `Post ${index}`,
  }));
  fakeServer({ 'GET /posts': posts, 'GET /projects': [project, { ...project, id: 'j2', title: 'Second' }] });
  openPage('/');
  expect(await screen.findByRole('heading', { name: 'Post 0', level: 2 })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'More posts' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Second' })).toHaveAttribute('href', '/projects/j2');
  expect(
    screen.getByRole('link', { name: /Mali Sample\s*Developer at Sample Studio, Bangkok/ })
  ).toBeVisible();
  expect(screen.getByRole('link', { name: 'Join the community' })).toHaveAttribute('href', '/sign-in');
  expect(screen.getByRole('link', { name: 'Robot night' })).toBeVisible();
});

test('the board on home can be paused', async () => {
  fakeServer();
  const { user } = openPage('/');
  await user.click(await screen.findByRole('button', { name: 'Pause animation' }));
  await user.click(screen.getByRole('button', { name: 'Play animation' }));
  expect(screen.getByRole('button', { name: 'Pause animation' })).toBeVisible();
});

test('empty lists say so', async () => {
  fakeServer({ 'GET /posts': [], 'GET /projects': [], 'GET /events': [], 'GET /profiles': [] });
  openPage('/');
  expect(await screen.findByText('No posts yet.')).toBeVisible();
  expect(screen.getByText('No projects yet.')).toBeVisible();
  expect(screen.getByText('Nothing planned yet.')).toBeVisible();
});

test.each([
  ['/blog', 'Blog', 'First post'],
  ['/projects', 'Projects', 'Bus board'],
  ['/events', 'Events', 'Robot night'],
  ['/profiles', 'Members', 'Mali Sample'],
])('%s lists everything', async (address, title, item) => {
  fakeServer();
  openPage(address);
  expect(await heading(title)).toBeVisible();
  expect(within(screen.getByRole('main')).getAllByText(item)[0]).toBeVisible();
});

test('a post is shown without anything that could run code', async () => {
  const body = '<p>Safe</p><img src="x" onerror="alert(1)"><script>alert(1)</script>';
  fakeServer({ 'GET /posts/p1': { ...post, body } });
  openPage('/blog/p1');
  expect(await screen.findByText('Safe')).toBeVisible();
  const main = screen.getByRole('main');
  expect(main.innerHTML).not.toMatch(/onerror|<script/);
  expect(screen.getByAltText('A screen')).toBeInTheDocument();
  expect(within(main).getByRole('link', { name: 'Mali Sample' })).toHaveAttribute('href', '/profiles/mali');
});

test('edit and delete buttons are only for the author', async () => {
  fakeServer({ user: kenji });
  const { user } = openPage('/blog/p1');
  await heading('First post');
  expect(screen.queryByRole('link', { name: 'Edit post' })).toBeNull();
  await user.click(within(screen.getByRole('navigation', { name: 'Main' })).getByText('Projects'));
  await user.click(await screen.findByRole('link', { name: 'Bus board' }));
  expect(await screen.findByRole('link', { name: 'Edit project' })).toBeVisible();
  expect(screen.getByText('Python, Raspberry Pi')).toBeVisible();
});

test('a profile shows the person and what they published', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fakeServer({
    'GET /profiles/mali': { ...profile, githubUsername: 'mali' },
    'GET https://api.github.com/users/mali/repos': [
      {
        id: 1,
        name: 'gadget',
        html_url: 'https://github.com/mali/gadget',
        description: 'x',
        stargazers_count: 3,
        forks_count: 1,
      },
    ],
  });
  openPage('/profiles/mali');
  expect(await heading('Mali Sample')).toBeVisible();
  expect(screen.getByRole('link', { name: 'First post' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Twitter' })).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Facebook' })).toBeNull();
  expect(screen.getByText('Feb 2023 – Present')).toBeVisible();
  expect(await screen.findByText('3 stars, 1 forks')).toBeVisible();
});

test('an author without a profile still has a page', async () => {
  const bare = { user: { ...kenji }, skills: [], experience: [], education: [] };
  fakeServer({ 'GET /profiles/u2': bare, 'GET /posts': [] });
  openPage('/profiles/u2');
  expect(await screen.findByText("Kenji Sample hasn't filled in a profile yet.")).toBeVisible();
  expect(screen.getByRole('link', { name: 'Bus board' })).toBeVisible();
});

test('a GitHub outage leaves the profile as it is', async () => {
  fakeServer({
    'GET /profiles/mali': { ...profile, githubUsername: 'mali' },
    'GET https://api.github.com/users/mali/repos': { status: 503 },
  });
  openPage('/profiles/mali');
  expect(await heading('Mali Sample')).toBeVisible();
  expect(screen.queryByText('Latest GitHub repositories')).toBeNull();
});

test('about describes the community and its main organizer', async () => {
  fakeServer();
  openPage('/about');
  expect(await heading('About the community')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Main organizer' })).toBeVisible();
  expect(within(screen.getByRole('main')).getByText(organizer.name)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Find an event' })).toHaveAttribute('href', '/events');
});

test('events to come are apart from those that are over', async () => {
  const over = {
    ...event,
    id: 'v0',
    title: 'Old night',
    startsAt: '2020-01-12T11:00:00Z',
    endsAt: '2020-01-12T13:00:00Z',
  };
  fakeServer({ 'GET /events': [over, event], 'GET /events/v0': over });
  const { user } = openPage('/events');
  expect(await heading('Events')).toBeVisible();
  const section = name => within(screen.getByRole('heading', { name }).closest('section'));
  expect(section('Coming up').getByRole('link', { name: 'Robot night' })).toBeVisible();
  await user.click(section('Past events').getByRole('link', { name: 'Old night' }));
  expect(await screen.findByText('This event is over.')).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Sign up' })).toBeNull();
});

test('an event says when, where and how to sign up', async () => {
  fakeServer();
  openPage('/events/v1');
  expect(await heading('Robot night')).toBeVisible();
  expect(screen.getByText(/Monday, January 12, 8:00.*10:00.*PM GMT\+9/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', 'https://example.com/robots');
  expect(within(screen.getByRole('main')).getByRole('link', { name: 'Kenji Sample' })).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Edit event' })).toBeNull();
});

test.each([['/nothing-here'], ['/blog/unknown']])('%s says the page was not found', async address => {
  fakeServer();
  openPage(address);
  expect(await heading('Page not found')).toBeVisible();
  expect(screen.getByRole('navigation', { name: 'Main' })).toBeVisible();
});

test('a server problem offers to try again', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fakeServer({ 'GET /posts': { status: 500, body: { message: 'x' } } });
  openPage('/blog');
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeVisible();
});

test.each([
  ['/project/j1', '/projects/j1'],
  ['/project', '/projects'],
  ['/resume', '/about'],
  ['/admin', '/sign-in'],
])('the 2018 address %s still leads somewhere', async (old, current) => {
  fakeServer();
  const { address } = openPage(old);
  await screen.findByRole('heading', { level: 1 });
  expect(address()).toBe(current);
});
