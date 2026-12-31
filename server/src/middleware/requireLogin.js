export function requireLogin(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Please sign in first' });
  next();
}
