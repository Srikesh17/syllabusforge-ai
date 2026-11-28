import { verifyToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { AUTH_COOKIE_NAME } from '../utils/cookies.js';
import * as userRepository from '../repositories/user.repository.js';

export async function requireAuth(req, res, next) {
  try {
    let token = null;

    if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
      token = req.cookies[AUTH_COOKIE_NAME];
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.substring(7);
    }

    if (!token) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return next(ApiError.unauthorized('Invalid or expired authentication session'));
    }

    const user = await userRepository.findUserById(decoded.userId);
    if (!user) {
      return next(ApiError.unauthorized('User account no longer exists'));
    }

    req.user = {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role
    };

    next();
  } catch (err) {
    next(err);
  }
}
