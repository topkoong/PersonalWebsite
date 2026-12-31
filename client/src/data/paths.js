/** Fills in an address: ('/posts/:id', { id: 7 }) gives '/posts/7'. */
export const fillPath = (path, params) =>
  path.replace(/:(\w+)/g, (match, name) => encodeURIComponent(params[name]));
