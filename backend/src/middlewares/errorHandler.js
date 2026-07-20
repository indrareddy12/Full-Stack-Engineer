/**
 * Global centralized Express error handler middleware
 */
function errorHandler(err, req, res, next) {
  console.error('❌ Server Error Context:', err.stack || err.message);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: message,
    // Only return stack traces in development mode to prevent leaking server details
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
}

module.exports = errorHandler;
