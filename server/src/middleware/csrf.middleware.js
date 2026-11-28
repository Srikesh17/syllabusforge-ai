import { ApiError } from '../utils/ApiError.js';
import { CSRF_COOKIE_NAME, AUTH_COOKIE_NAME } from '../utils/cookies.js';

export function verifyCsrf(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const hasAuthCookie = req.cookies && req.cookies[AUTH_COOKIE_NAME];
  if (!hasAuthCookie) {
    return next();
  }

  const headerCsrf = req.headers['x-csrf-token'];
  const cookieCsrf = req.cookies ? req.cookies[CSRF_COOKIE_NAME] : null;

  if (!cookieCsrf || !headerCsrf || headerCsrf !== cookieCsrf) {
    return next(ApiError.forbidden('Invalid or missing CSRF token', 'CSRF_ERROR'));
  }

  next();
}
