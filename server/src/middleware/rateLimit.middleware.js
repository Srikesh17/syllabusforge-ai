import rateLimit from 'express-rate-limit';
import { ApiResponse } from '../utils/ApiResponse.js';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return ApiResponse.error(res, 429, 'RATE_LIMIT_EXCEEDED', 'Too many authentication attempts. Please try again later.');
  }
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return ApiResponse.error(res, 429, 'RATE_LIMIT_EXCEEDED', 'Too many requests. Please slow down.');
  }
});
