import { ApiError } from '../utils/ApiError.js';

export function requireAdmin(req, res, next) {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required'));
  }
  if (req.user.role !== 'admin') {
    return next(ApiError.forbidden('Administrative role required for this operation.'));
  }
  return next();
}
