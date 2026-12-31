// The only file that talks to this site's server.

/** What the server accepts, so that people hear about a wrong file before uploading it. */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

/** An answer other than success. `fields` holds a message for each form field that needs fixing. */
export class ApiError extends Error {
  constructor(status, { message, fields } = {}) {
    super(message || 'The server did not answer. Please try again.');
    this.status = status;
    this.fields = fields;
  }
}

/** Sends one request. The browser adds the session cookie by itself, because the address is on this site. */
async function send(method, path, { body, contentType } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: contentType && { 'Content-Type': contentType },
    body,
  });
  const isJson = response.headers.get('content-type')?.includes('json');
  const result = isJson ? await response.json() : undefined;
  if (!response.ok) throw new ApiError(response.status, result);
  return result;
}

const sendJson = (method, path, values) =>
  send(method, path, { body: JSON.stringify(values), contentType: 'application/json' });

/** One function for each kind of request, such as api.get('/posts'). Paths leave out the /api. */
export const api = {
  get: path => send('GET', path),
  post: (path, values) => sendJson('POST', path, values),
  put: (path, values) => sendJson('PUT', path, values),
  delete: path => send('DELETE', path),
};

/** Sends a picture file and returns its address on this site. */
export async function uploadImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) {
    throw new ApiError(415, { message: 'Choose a JPEG, PNG, WebP or GIF picture' });
  }
  if (file.size > MAX_IMAGE_BYTES) throw new ApiError(413, { message: 'Choose a picture smaller than 3 MB' });
  const { url } = await send('POST', '/images', { body: file, contentType: file.type });
  return url;
}
