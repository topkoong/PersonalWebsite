/** Stops a request with 403 from someone an organizer has blocked. Use it after requireSignIn. */
export function requireNotBlocked(req, res, next) {
  if (req.user.block) return res.status(403).json({ message: 'An organizer blocked this account' });
  next();
}
