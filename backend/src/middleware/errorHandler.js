const multer = require('multer');
const env = require('../config/env');
const { sendError } = require('../utils/apiResponse');

function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `File exceeds maximum allowed size of ${Math.round(env.upload.maxSizeBytes / (1024 * 1024))} MB`
        : err.message;
    return sendError(res, { statusCode: 400, message });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return sendError(res, {
      statusCode: 401,
      message: err.name === 'TokenExpiredError' ? 'Authentication token expired' : 'Invalid authentication token',
    });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return sendError(res, {
      statusCode: 409,
      message: 'A record with the same unique identifier already exists',
    });
  }

  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return sendError(res, {
      statusCode: 409,
      message: 'Cannot delete record because it is referenced by existing items',
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return sendError(res, {
      statusCode: 400,
      message: 'Referenced parent record does not exist',
    });
  }

  if (err.message === 'CORS origin not allowed') {
    return sendError(res, { statusCode: 403, message: 'Origin not allowed by CORS policy' });
  }

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  if (env.nodeEnv !== 'test' && statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  return sendError(res, {
    statusCode,
    message,
    errors: err.details || undefined,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
