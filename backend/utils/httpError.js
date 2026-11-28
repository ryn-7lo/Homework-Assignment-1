/**
 * An error that carries an HTTP status code (and optional field-level details)
 * so route handlers can `throw` and let the central error handler respond.
 */
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

/** Escape user input before using it inside a RegExp. */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Trim a scalar request value; returns '' for null/undefined/objects. */
function cleanString(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

module.exports = { HttpError, escapeRegex, cleanString };
