// Central place that turns every error into the same JSON format.
const AppError = require('../utils/AppError');
const env = require('../config/env');

// 404 for routes that do not exist
const notFound = (req, res, next) =>
  next(new AppError(404, 'ROUTE_NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Broken JSON body sent by the client
  if (err.type === 'entity.parse.failed') {
    err = new AppError(400, 'INVALID_JSON', 'Request body is not valid JSON');
  }

  // Unexpected error: log it on the server, but never send the stack trace to the client
  if (!(err instanceof AppError)) {
    if (!env.isTest) console.error(err);
    err = new AppError(500, 'INTERNAL_ERROR', 'Something went wrong on the server');
  }

  const body = { success: false, error: { code: err.code, message: err.message } };
  if (err.details) body.error.details = err.details;
  res.status(err.statusCode).json(body);
};

module.exports = { notFound, errorHandler };
