// Loaders fetch what a page needs before it shows. Actions handle its forms.
// After any action, React Router reloads the loaders, so pages stay up to date.
import { redirect } from 'react-router';
import { api, ApiError } from './api.js';

export const load = path => ({ params }) => api.get(fill(path, params));

export async function requireUser() {
  const { user } = await api.get('/session');
  if (!user) throw redirect('/sign-in');
  return user;
}

export const loadSignedIn = path => async ({ params }) => {
  await requireUser();
  return path ? api.get(fill(path, params)) : null;
};

export async function loadHome() {
  const [posts, projects, profiles] = await Promise.all([api.get('/posts'), api.get('/projects'), api.get('/profiles')]);
  return { posts, projects, profiles };
}

// A profile page shows the person, and everything they added.
export async function loadProfile({ params }) {
  const profile = await api.get(fill('/profiles/:handle', params));
  const user = profile._user?._id;
  if (!user) return { profile, posts: [], projects: [] };
  const [posts, projects] = await Promise.all([api.get(`/posts?user=${user}`), api.get(`/projects?user=${user}`)]);
  return { profile, posts, projects };
}

// Sends a form to the API, then goes to another page. If the server finds a
// problem, the form stays open and shows it.
export const save = (method, path, goTo) => async ({ request, params }) => {
  try {
    const result = await api[method](fill(path, params), readForm(await request.formData()));
    return redirect(typeof goTo === 'function' ? goTo(result) : goTo);
  } catch (error) {
    if (error instanceof ApiError) return { message: error.message, fields: error.fields ?? {} };
    throw error;
  }
};

export const remove = (path, goTo) => async ({ params }) => {
  await api.delete(fill(path, params));
  return redirect(goTo);
};

export async function signOut() {
  await api.post('/logout');
  return redirect('/');
}

const fill = (path, params) =>
  path.replace(/:(\w+)/g, (_, name) => encodeURIComponent(params[name]));

// Turns a field named "social.twitter" into { social: { twitter } }.
function readForm(formData) {
  const values = {};
  for (const [name, value] of formData) {
    const [group, key] = name.split('.');
    if (key) (values[group] ??= {})[key] = value;
    else values[name] = value;
  }
  return values;
}
