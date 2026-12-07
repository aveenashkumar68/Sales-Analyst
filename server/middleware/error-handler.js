/**
 * Central Express error handler.
 */
export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: 'File exceeds the 10 MB upload limit.',
      code: 'FILE_TOO_LARGE',
    });
  }

  const status = err?.status || 500;
  const code = err?.code || (status === 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST');
  const message = status === 500 && process.env.NODE_ENV === 'production'
    ? 'An unexpected server error occurred.'
    : (err?.message || 'Request failed.');

  if (status >= 500) {
    console.error(`[ERROR] ${code}:`, err?.message);
  }

  return res.status(status).json({ error: message, code });
}
