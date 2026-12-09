import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().optional(),
  JWT_SECRET: z.string().min(32).default('default_development_jwt_secret_must_be_long_and_secure'),
  JWT_EXPIRES_IN: z.string().default('1d'),
  BCRYPT_ROUNDS: z.coerce.number().default(10),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  COOKIE_SECURE: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(false),
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  DOCUMENT_MAX_CONTENT_LENGTH: z.coerce.number().default(50000),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  GEMINI_TIMEOUT_MS: z.coerce.number().default(60000),
  GENERATOR_MAX_QUESTIONS: z.coerce.number().default(10),
  GENERATOR_MAX_SOURCE_LENGTH: z.coerce.number().default(30000),
  GENERATOR_MAX_INPUT_TOKENS: z.coerce.number().default(16000),
  GENERATOR_MAX_OUTPUT_TOKENS: z.coerce.number().default(8192),
  GENERATOR_RATE_LIMIT_PER_MINUTE: z.coerce.number().default(3),
  GENERATOR_DAILY_BATCH_LIMIT: z.coerce.number().default(20),
  GENERATOR_MAX_CONCURRENT_JOBS: z.coerce.number().default(2),
  GENERATOR_MAX_REPAIR_ATTEMPTS: z.coerce.number().default(1),
  GENERATOR_GLOBAL_DAILY_TOKEN_LIMIT: z.coerce.number().default(200000),
  CRITIC_MODEL: z.string().optional().default(''),
  CRITIC_TIMEOUT_MS: z.coerce.number().default(60000),
  CRITIC_MAX_OUTPUT_TOKENS: z.coerce.number().default(4096),
  CRITIC_MAX_REPAIR_ATTEMPTS: z.coerce.number().default(1),
  CRITIC_DAILY_AUDIT_LIMIT: z.coerce.number().default(50),
  CRITIC_RATE_LIMIT_PER_MINUTE: z.coerce.number().default(5),
  CRITIC_MAX_CONCURRENT_JOBS: z.coerce.number().default(2),
  CRITIC_PASS_SCORE: z.coerce.number().default(85),
  CRITIC_CRITICAL_SCORE: z.coerce.number().default(60),
  CRITIC_MIN_ESSENTIAL_DIMENSION_SCORE: z.coerce.number().default(80),
  AUTO_AUDIT_ENABLED: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(true),
  AUTO_REGENERATION_ENABLED: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(false),
  REGENERATION_MAX_ATTEMPTS: z.coerce.number().default(2),
  REGENERATION_DAILY_LIMIT: z.coerce.number().default(10),
  AI_GLOBAL_DAILY_TOKEN_LIMIT: z.coerce.number().default(200000),
  HUMAN_REVIEW_ENABLED: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(true),
  APPROVAL_REQUIRE_COMPLETED_AUDIT: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(true),
  APPROVAL_ALLOW_NONCRITICAL_OVERRIDE: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(false),
  AUTO_AUDIT_HUMAN_REVISIONS: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(true),
  REVIEW_MAX_BULK_ITEMS: z.coerce.number().default(50),
  REVIEW_HEARTBEAT_SECONDS: z.coerce.number().default(30),
  REVIEW_IDLE_TIMEOUT_SECONDS: z.coerce.number().default(120),
  ASSESSMENT_MAX_QUESTIONS: z.coerce.number().default(100),
  ASSESSMENT_EXPORT_ENABLED: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(true),
  EXPORT_MAX_FILE_SIZE_MB: z.coerce.number().default(10),
  EXPORT_TIMEOUT_MS: z.coerce.number().default(30000),
  EXPORT_RATE_LIMIT_PER_MINUTE: z.coerce.number().default(5),
  EXPORT_DAILY_LIMIT: z.coerce.number().default(50),
  ANALYTICS_ENABLED: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(true),
  ANALYTICS_DEFAULT_RANGE_DAYS: z.coerce.number().default(30),
  ANALYTICS_MAX_RANGE_DAYS: z.coerce.number().default(366),
  AI_EVALUATION_ENABLED: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(false),
  EVALUATION_MAX_CASES: z.coerce.number().default(40),
  EVALUATION_MAX_CONCURRENT_CALLS: z.coerce.number().default(2),
  EVALUATION_DAILY_CALL_LIMIT: z.coerce.number().default(100),
  EVALUATION_JOB_TIMEOUT_MS: z.coerce.number().default(600000),
  EVALUATION_MAX_RETRIES: z.coerce.number().default(1),
  AUTOMATION_ENABLED: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(false),
  N8N_BASE_URL: z.string().optional().default(''),
  N8N_WEBHOOK_PATH: z.string().optional().default(''),
  N8N_OUTBOUND_AUTH_SECRET: z.string().optional().default(''),
  AUTOMATION_SERVICE_AUTH_SECRET: z.string().optional().default(''),
  AUTOMATION_WEBHOOK_TOLERANCE_SECONDS: z.coerce.number().default(300),
  AUTOMATION_MAX_RETRIES: z.coerce.number().default(2),
  AUTOMATION_MAX_CONCURRENT_RUNS: z.coerce.number().default(2),
  AUTOMATION_DAILY_RUN_LIMIT: z.coerce.number().default(10),
  AUTOMATION_MAX_QUESTIONS_PER_RUN: z.coerce.number().default(20),
  AUTOMATION_POLL_INTERVAL_MS: z.coerce.number().default(3000),
  AUTOMATION_RUN_TIMEOUT_MS: z.coerce.number().default(900000),
  WEEKLY_REPORTS_ENABLED: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(true)
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
