import { env } from './env.js';

export const evaluationConfig = {
  enabled: env.AI_EVALUATION_ENABLED,
  maxCases: env.EVALUATION_MAX_CASES,
  maxConcurrentCalls: env.EVALUATION_MAX_CONCURRENT_CALLS,
  dailyCallLimit: env.EVALUATION_DAILY_CALL_LIMIT,
  jobTimeoutMs: env.EVALUATION_JOB_TIMEOUT_MS,
  maxRetries: env.EVALUATION_MAX_RETRIES
};
