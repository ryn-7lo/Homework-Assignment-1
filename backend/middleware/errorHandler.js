const { HttpError } = require('../utils/httpError');
const { isDatabaseReady } = require('../db');

const FIELD_LABELS = { studentId: 'student ID', courseId: 'course ID', student: 'enrollment', course: 'enrollment' };

/** Reject API calls with 503 while MongoDB is not connected, instead of hanging. */
function requireDatabase(req, res, next) {
  if (isDatabaseReady()) return next();
  return res.status(503).json({ error: 'The database is not available right now. Make sure MongoDB is running and try again.' });
}

/** Unknown /api route. */
function apiNotFound(req, res) {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
}

/** Central error handler: converts known errors into JSON with a proper status code. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, ...(err.details && { details: err.details }) });
  }

  // Malformed JSON body (from express.json()).
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }

  // Mongoose schema validation.
  if (err.name === 'ValidationError') {
    const details = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
    return res.status(400).json({ error: Object.values(details)[0] || 'Validation failed.', details });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}.` });
  }

  // Unique index violation (race condition fallback; routes also pre-check).
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0];
    const label = FIELD_LABELS[field] || field || 'record';
    return res.status(409).json({
      error: `That ${label} already exists.`,
      ...(field && { details: { [field]: `That ${label} already exists.` } }),
    });
  }

  // Lost connection mid-request.
  if (/Mongo(Server|Network|ServerSelection|NotConnected)/.test(err.name || '')) {
    console.error('Database error:', err.message);
    return res.status(503).json({ error: 'The database is not available right now. Please try again shortly.' });
  }

  console.error('Unexpected error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
}

module.exports = { requireDatabase, apiNotFound, errorHandler };
