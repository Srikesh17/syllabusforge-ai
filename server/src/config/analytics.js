import { env } from './env.js';

export const analyticsConfig = {
  enabled: env.ANALYTICS_ENABLED,
  defaultRangeDays: env.ANALYTICS_DEFAULT_RANGE_DAYS,
  maxRangeDays: env.ANALYTICS_MAX_RANGE_DAYS,
  metricDefinitionVersion: '1.0'
};
