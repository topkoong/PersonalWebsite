import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { vi } from 'vitest';
import { routes } from '../src/routes.jsx';

export const mali = { id: 'u1', displayName: 'Mali Sample', avatarUrl: '/mali.webp', handle: 'mali' };
export const kenji = { id: 'u2', displayName: 'Kenji Sample', avatarUrl: '' };

export const post = {
  id: 'p1',
  title: 'First post',
  tag: 'Screens',
  body: '<p>Hello <strong>there</strong></p>',
  coverImageUrl: '/cover.webp',
  coverImageAlt: 'A screen',
  createdAt: '2026-12-30T10:00:00Z',
  publishedAt: '2026-12-30T10:00:00Z',
  isDraft: false,
  author: mali,
  authorName: mali.displayName,
};
export const project = {
  id: 'j1',
  title: 'Bus board',
  technologies: ['Python', 'Raspberry Pi'],
  description: 'Shows the next bus',
  coverImageUrl: '',
  coverImageAlt: '',
  createdAt: '2026-11-22T00:00:00Z',
  publishedAt: '2026-11-22T00:00:00Z',
  isDraft: false,
  author: kenji,
  authorName: kenji.displayName,
};
export const event = {
  id: 'v1',
  title: 'Robot night',
  startsAt: '2099-01-12T11:00:00Z',
  endsAt: '2099-01-12T13:00:00Z',
  timeZone: 'Asia/Tokyo',
  location: 'Tokyo',
  signUpUrl: 'https://example.com/robots',
  description: 'Bring a robot',
  createdAt: '2026-12-01T00:00:00Z',
  publishedAt: '2026-12-01T00:00:00Z',
  isDraft: false,
  author: kenji,
  authorName: kenji.displayName,
};
export const profile = {
  id: 'f1',
  user: mali,
  handle: 'mali',
  status: 'Developer',
  company: 'Sample Studio',
  location: 'Bangkok',
  bio: 'Builds gadgets',
  skills: ['CSS', 'Arduino'],
  websiteUrl: 'https://example.com',
  githubUsername: '',
  socialLinks: { twitter: 'https://example.com/t', facebook: '' },
  experience: [
    {
      id: 'e1',
      title: 'Engineer',
      company: 'Acme',
      location: '',
      startDate: '2023-02-01',
      endDate: null,
      description: 'Built it',
    },
  ],
  education: [],
};

const defaults = {
  'GET /posts': [post],
  'GET /posts/p1': post,
  'GET /projects': [project],
  'GET /projects/j1': project,
  'GET /events': [event],
  'GET /events/v1': event,
  'GET /profiles': [profile],
  'GET /profiles/mali': profile,
  'GET /profile': profile,
  'GET /posts/mine': [],
  'GET /projects/mine': [],
  'GET /events/mine': [],
  'GET /posts/removed': [],
  'GET /projects/removed': [],
  'GET /events/removed': [],
  'GET /reports': [],
  'GET /members/blocked': [],
};

const json = (status, body) =>
  body === undefined ? new Response(null, { status }) : Response.json(body, { status });

/**
 * Stands in for the server. `answers` maps "METHOD /path" to a body, or to
 * { status, body }. Returns the requests that change something, for checking.
 */
export function fakeServer({ user = null, googleSignInUrl = null, sampleUsers = [], ...answers } = {}) {
  const all = { ...defaults, 'GET /session': { user, googleSignInUrl, sampleUsers }, ...answers };
  const changes = [];
  vi.stubGlobal('fetch', async (url, { method = 'GET', body } = {}) => {
    const key = `${method} ${String(url).replace(/^\/api|\?.*$/g, '')}`;
    if (method !== 'GET') changes.push({ key, body: typeof body === 'string' ? JSON.parse(body) : body });
    if (!(key in all)) return method === 'DELETE' ? json(204) : json(404, { message: 'Not found' });
    const answer = all[key];
    return answer?.status >= 200 ? json(answer.status, answer.body) : json(200, answer);
  });
  return changes;
}

/** Opens the whole app at an address, as a browser would. */
export function openPage(address) {
  const router = createMemoryRouter(routes, { initialEntries: [address] });
  const { unmount } = render(<RouterProvider router={router} />);
  return { unmount, user: userEvent.setup(), address: () => router.state.location.pathname };
}
