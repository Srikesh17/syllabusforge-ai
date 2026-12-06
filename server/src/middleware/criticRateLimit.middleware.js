import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const criticLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: () => (env.NODE_ENV === 'test' || process.env.NODE_ENV === 'test' ? 100 : env.CRITIC_RATE_LIMIT_PER_MINUTE),
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
  handler: (req, res) => {
    return ApiResponse.error(
      res,
      429,
      'CRITIC_RATE_LIMIT_EXCEEDED',
      'Too many audit or regeneration requests. Please wait a minute before trying again.'
    );
  }
});
