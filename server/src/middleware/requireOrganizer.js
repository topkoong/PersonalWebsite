/** Stops a request with 403 unless an organizer is signed in. Use it after requireSignIn. */
export function requireOrganizer(req, res, next) {
  if (!req.user.isOrganizer) return res.status(403).json({ message: 'Only an organizer can do this' });
  next();
}
