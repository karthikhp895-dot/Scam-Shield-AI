import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const notFound = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const normalizeError = (err) => {
  if (err.name === 'CastError') {
    return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return new AppError(`Duplicate value for ${field}`, 409);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return new AppError(errors[0]?.message || 'Validation failed', 400, errors);
  }

  if (err.name === 'JsonWebTokenError') {
    return new AppError('Invalid authentication token', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return new AppError('Authentication token has expired', 401);
  }

  return err;
};

export const errorHandler = (err, _req, res, _next) => {
  const normalized = normalizeError(err);
  const statusCode = normalized.statusCode || 500;
  const message =
    normalized.isOperational || env.nodeEnv !== 'production'
      ? normalized.message
      : 'Internal server error';

  const responseBody = {
    success: false,
    message,
  };

  if (normalized.errors) {
    responseBody.errors = normalized.errors;
  }

  if (env.nodeEnv === 'development' && !normalized.isOperational && err.stack) {
    responseBody.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
};
