const ApiError = require('../utils/ApiError');

const DATABASE_DOWN = ['MongooseServerSelectionError', 'MongoServerSelectionError', 'MongoNetworkError'];

function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
}

// Turns any known error into an ApiError with the right status code
function normalize(error) {
  if (error instanceof ApiError) return error;

  if (error.type === 'entity.parse.failed') return new ApiError(400, 'Malformed JSON in request body');
  if (error.type === 'entity.too.large') return new ApiError(413, 'Request body is too large');

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0];
    return new ApiError(
      409,
      field ? `A student with this ${field} already exists` : 'studentId or email already exists'
    );
  }

  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ApiError(400, 'Validation failed', details);
  }

  // Mongoose queues queries while disconnected and fails them with "buffering timed out"
  if (DATABASE_DOWN.includes(error.name) || /buffering timed out/.test(error.message)) {
    return new ApiError(503, 'Database is unavailable');
  }

  if (error.status >= 400 && error.status < 500) return new ApiError(error.status, error.message);

  return new ApiError(500, 'Internal server error');
}

// Express recognizes an error handler by its four arguments
function errorHandler(error, req, res, _next) {
  const apiError = normalize(error);

  if (apiError.status >= 500) console.error(`${req.method} ${req.originalUrl}`, error);

  res.status(apiError.status).json({
    success: false,
    error: { message: apiError.message, details: apiError.details },
  });
}

module.exports = { notFoundHandler, errorHandler };
