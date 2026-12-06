import { env } from './env.js';

export const exportConfig = {
  enabled: env.ASSESSMENT_EXPORT_ENABLED,
  maxFileSizeBytes: env.EXPORT_MAX_FILE_SIZE_MB * 1024 * 1024,
  timeoutMs: env.EXPORT_TIMEOUT_MS,
  rateLimitPerMinute: env.EXPORT_RATE_LIMIT_PER_MINUTE,
  dailyLimit: env.EXPORT_DAILY_LIMIT,
  formats: ['pdf', 'csv', 'json'],
  variants: ['student', 'educator'],
  mimeTypes: {
    pdf: 'application/pdf',
    csv: 'text/csv; charset=utf-8',
    json: 'application/json; charset=utf-8'
  }
};
