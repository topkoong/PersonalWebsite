// Actions handle submitted forms. After one runs, React Router runs the page's
// loaders again, so the page always shows what the server has.
import { redirect } from 'react-router';
import { api, ApiError } from '../api/client.js';
import { fillPath } from './paths.js';

/**
 * Sends a form to the API, then goes to another page. If the server finds a problem,
 * the form stays open and reads the messages with useActionData().
 */
export const submitForm =
  (method, path, goTo) =>
  async ({ request, params }) => {
    const values = readForm(await request.formData());
    try {
      const saved = await api[method](fillPath(path, params), values);
      return redirect(typeof goTo === 'function' ? goTo(saved) : fillPath(goTo, params));
    } catch (error) {
      if (error instanceof ApiError) return { message: error.message, fields: error.fields ?? {} };
      throw error;
    }
  };

/** Sends a small form without leaving the page. Use it with a fetcher. */
export const sendTo =
  (method, path) =>
  async ({ request, params }) => {
    await api[method](fillPath(path, params), readForm(await request.formData()));
    return null;
  };

/** Deletes what is at `path`, then goes to another page. */
export const deleteAt =
  (path, goTo) =>
  async ({ params }) => {
    await api.delete(fillPath(path, params));
    return redirect(fillPath(goTo, params));
  };

/** Ends the session on the server, which is what signs someone out. */
export const signOut = deleteAt('/session', '/');

/** Turns the form into an object. A field named "socialLinks.twitter" becomes { socialLinks: { twitter } }. */
export function readForm(formData) {
  const values = {};
  for (const [name, value] of formData) {
    const [group, key] = name.split('.');
    if (key) (values[group] ??= {})[key] = value;
    else values[name] = value;
  }
  return values;
}
