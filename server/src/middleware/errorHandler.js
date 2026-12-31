import { ZodError } from 'zod';

const MONGO_DUPLICATE_KEY = 11000;
const INVALID_FIELDS = 'Please check the highlighted fields';

/** The answer for an address or record that doesn't exist. */
export function notFound(req, res) {
  res.status(404).json({ message: 'Not found' });
}

/**
 * Express passes any error thrown in a route here. Every error answer has a
 * `message`, plus `fields` when particular form fields need fixing.
 */
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ZodError) {
    const fields = {};
    for (const issue of error.issues) fields[issue.path.join('.')] ??= issue.message;
    return res.status(400).json({ message: INVALID_FIELDS, fields });
  }
  // The handle is the only unique field a person can fill in.
  if (error.code === MONGO_DUPLICATE_KEY && error.keyPattern?.handle) {
    return res.status(400).json({ message: INVALID_FIELDS, fields: { handle: 'That handle is taken' } });
  }
  // An id in the address that can't be a real id.
  if (error.name === 'CastError') return notFound(req, res);
  // Errors Express itself raises, such as a body that is too large.
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server' });
}
