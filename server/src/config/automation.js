import { env } from './env.js';

export const automationConfig = {
  enabled: env.AUTOMATION_ENABLED,
  n8nBaseUrl: env.N8N_BASE_URL,
  n8nWebhookPath: env.N8N_WEBHOOK_PATH,
  outboundAuthSecret: env.N8N_OUTBOUND_AUTH_SECRET,
  serviceAuthSecret: env.AUTOMATION_SERVICE_AUTH_SECRET,
  webhookToleranceSeconds: env.AUTOMATION_WEBHOOK_TOLERANCE_SECONDS,
  maxRetries: env.AUTOMATION_MAX_RETRIES,
  maxConcurrentRuns: env.AUTOMATION_MAX_CONCURRENT_RUNS,
  dailyRunLimit: env.AUTOMATION_DAILY_RUN_LIMIT,
  maxQuestionsPerRun: env.AUTOMATION_MAX_QUESTIONS_PER_RUN,
  pollIntervalMs: env.AUTOMATION_POLL_INTERVAL_MS,
  runTimeoutMs: env.AUTOMATION_RUN_TIMEOUT_MS,
  weeklyReportsEnabled: env.WEEKLY_REPORTS_ENABLED
};

export function isN8nConfigured() {
  return Boolean(
    automationConfig.enabled &&
      automationConfig.n8nBaseUrl &&
      automationConfig.n8nWebhookPath
  );
}
