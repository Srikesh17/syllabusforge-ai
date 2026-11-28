import { ApiError } from '../utils/ApiError.js';

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(ApiError.forbidden('Administrator privileges required'));
  }
  next();
}
