import * as authService from '../services/auth.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { setAuthCookie, clearAuthCookie, generateCsrfToken, setCsrfCookie } from '../utils/cookies.js';

export async function register(req, res, next) {
  try {
    const { user, token } = await authService.register(req.body);
    setAuthCookie(res, token);
    const csrfToken = generateCsrfToken();
    setCsrfCookie(res, csrfToken);

    return ApiResponse.success(res, { user, csrfToken }, 201, 'Account created successfully.');
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { user, token } = await authService.login(req.body);
    setAuthCookie(res, token);
    const csrfToken = generateCsrfToken();
    setCsrfCookie(res, csrfToken);

    return ApiResponse.success(res, { user, csrfToken }, 200, 'Authenticated successfully.');
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    clearAuthCookie(res);
    return ApiResponse.success(res, null, 200, 'Logged out successfully.');
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    const csrfToken = generateCsrfToken();
    setCsrfCookie(res, csrfToken);

    return ApiResponse.success(res, { user, csrfToken });
  } catch (err) {
    next(err);
  }
}
