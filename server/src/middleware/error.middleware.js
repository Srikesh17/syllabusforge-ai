import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { env } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return ApiResponse.error(res, err.statusCode, err.code, err.message, err.details);
  }

  if (err.name === 'SyntaxError' && err.status === 400 && 'body' in err) {
    return ApiResponse.error(res, 400, 'BAD_REQUEST', 'Malformed JSON payload');
  }

  if (env.NODE_ENV !== 'production' && env.NODE_ENV !== 'test') {
    console.error('Unhandled Server Error:', err);
  }

  return ApiResponse.error(res, 500, 'INTERNAL_SERVER_ERROR', 'An unexpected server error occurred.');
}

export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}
