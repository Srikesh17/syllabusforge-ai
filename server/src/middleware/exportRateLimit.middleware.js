import rateLimit from 'express-rate-limit';
import { exportConfig } from '../config/exportConfig.js';

export const exportLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: exportConfig.rateLimitPerMinute,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
  message: {
    success: false,
    error: {
      message: 'Too many export requests. Please wait a minute before trying again.',
      code: 'EXPORT_RATE_LIMIT'
    }
  }
});
