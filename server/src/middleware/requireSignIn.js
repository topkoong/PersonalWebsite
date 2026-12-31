/** Stops a request with 401 unless someone is signed in. */
export function requireSignIn(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Please sign in first' });
  next();
}
