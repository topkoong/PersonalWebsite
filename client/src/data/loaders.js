// Loaders fetch what a page needs before it shows. Pages read it with useLoaderData().
import { redirect } from 'react-router';
import { api, ApiError } from '../api/client.js';
import { fillPath } from './paths.js';

/** Makes a loader that fetches one address of the API. `:id` is filled in from the page's own address. */
const loadFrom =
  path =>
  ({ params }) =>
    api.get(fillPath(path, params));

// One loader for each thing the API offers. `:id` and `:handle` come from the address of the page.
export const loadSession = loadFrom('/session');
export const loadPosts = loadFrom('/posts');
export const loadPost = loadFrom('/posts/:id');
export const loadProjects = loadFrom('/projects');
export const loadProject = loadFrom('/projects/:id');
export const loadEvents = loadFrom('/events');
export const loadEvent = loadFrom('/events/:id');
export const loadProfiles = loadFrom('/profiles');
export const loadMember = loadFrom('/profiles/:id');
export const loadOwnProfile = loadFrom('/profile');

/** Loads the same address for posts, projects and events. */
async function loadEachKind(address) {
  const [posts, projects, events] = await Promise.all(
    ['posts', 'projects', 'events'].map(kind => api.get(`/${kind}/${address}`))
  );
  return { posts, projects, events };
}

/** Your profile, and everything you made, drafts included. */
export async function loadAccount() {
  const [profile, work] = await Promise.all([api.get('/profile'), loadEachKind('mine')]);
  return { profile, work };
}

/** What organizers look after: reports, what was taken down, and who is blocked. */
export async function loadOrganizer() {
  const [reports, removed, blocked] = await Promise.all([
    api.get('/reports'),
    loadEachKind('removed'),
    api.get('/members/blocked'),
  ]);
  return { reports, removed, blocked };
}

/** Everything on Home. Fetched at the same time, so the slowest one decides how long it takes. */
export async function loadHome() {
  const [posts, projects, events, profiles] = await Promise.all([
    api.get('/posts'),
    api.get('/projects'),
    api.get('/events'),
    api.get('/profiles'),
  ]);
  return { posts, projects, events, profiles };
}

/** A profile page shows the person, and everything they published. */
export async function loadProfile({ params }) {
  const profile = await api.get(fillPath('/profiles/:handle', params));
  const userId = profile.user?.id;
  if (!userId) return { profile, posts: [], projects: [], events: [] };
  const [posts, projects, events] = await Promise.all([
    api.get(`/posts?author=${userId}`),
    api.get(`/projects?author=${userId}`),
    api.get(`/events?author=${userId}`),
  ]);
  return { profile, posts, projects, events };
}

/** Wraps a loader so that visitors are sent to the sign-in page instead. */
export const signedInOnly =
  (loader = () => null) =>
  async args => {
    const { user } = await api.get('/session');
    if (!user) throw redirect('/sign-in');
    return loader(args, user);
  };

/** Like signedInOnly, and sends blocked people to their account page, which says why. */
export const publisherOnly = loader =>
  signedInOnly((args, user) => {
    if (user.block) throw redirect('/account');
    return loader?.(args, user) ?? null;
  });

/** Like publisherOnly, and shows "Page not found" for things someone else published. */
export const authorOnly = loader =>
  publisherOnly(async (args, user) => {
    const item = await loader(args);
    if (item.author?.id !== user.id) throw new ApiError(404);
    return item;
  });

/** Like signedInOnly, and shows "Page not found" to anyone who is not an organizer. */
export const organizerOnly = loader =>
  signedInOnly((args, user) => {
    if (!user.isOrganizer) throw new ApiError(404);
    return loader(args);
  });
