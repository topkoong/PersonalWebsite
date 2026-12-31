// The only file that talks to this site's server.

export class ApiError extends Error {
  constructor(status, { message, fields } = {}) {
    super(message || 'The server did not answer. Please try again.');
    this.status = status;
    this.fields = fields;
  }
}

async function request(method, path, body) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const isJson = response.headers.get('content-type')?.includes('json');
  const result = isJson ? await response.json() : undefined;
  if (!response.ok) throw new ApiError(response.status, result);
  return result;
}

// Sends a picture file and returns its address on this site.
export async function uploadPicture(file) {
  if (file.size > 3 * 1024 * 1024) throw new ApiError(413, { message: 'Choose a picture smaller than 3 MB' });
  const response = await fetch('/api/images', { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
  const result = await response.json().catch(() => undefined);
  if (!response.ok) throw new ApiError(response.status, result);
  return result.url;
}

export const api = {
  get: path => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: path => request('DELETE', path),
};
