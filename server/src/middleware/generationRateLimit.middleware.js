import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const generationLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: () => (env.NODE_ENV === 'test' || process.env.NODE_ENV === 'test' ? 100 : env.GENERATOR_RATE_LIMIT_PER_MINUTE),
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
  handler: (req, res) => {
    return ApiResponse.error(
      res,
      429,
      'GENERATION_RATE_LIMIT_EXCEEDED',
      'Too many assessment generation requests. Please wait a minute before trying again.'
    );
  }
});
