import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import * as generationRepository from '../repositories/generation.repository.js';

export async function checkPreGenerationLimits(userId) {
  const activeJobs = await generationRepository.countActiveProcessingJobs(userId);
  if (activeJobs >= env.GENERATOR_MAX_CONCURRENT_JOBS) {
    throw new ApiError(
      429,
      'You already have generation requests in progress. Please wait for them to finish.',
      'CONCURRENT_JOB_LIMIT'
    );
  }

  const globalTokens = await generationRepository.getGlobalDailyTokens();
  if (globalTokens >= env.GENERATOR_GLOBAL_DAILY_TOKEN_LIMIT) {
    throw new ApiError(
      503,
      'Daily system AI generation capacity has been reached. Please try again tomorrow.',
      'GLOBAL_QUOTA_EXCEEDED'
    );
  }
}

export async function reserveUserDailyQuota(dbClient, userId) {
  const reserved = await generationRepository.reserveDailyBatchQuota(
    dbClient,
    userId,
    env.GENERATOR_DAILY_BATCH_LIMIT
  );
  if (!reserved) {
    throw new ApiError(
      429,
      `Daily generation limit of ${env.GENERATOR_DAILY_BATCH_LIMIT} batches reached.`,
      'DAILY_QUOTA_EXCEEDED'
    );
  }
  return reserved;
}

export async function recordTokenUsage(userId, inputTokens, outputTokens) {
  const total = (inputTokens || 0) + (outputTokens || 0);
  if (total > 0) {
    await generationRepository.addDailyTokens(userId, total);
  }
}
