import * as analyticsRepository from '../repositories/analytics.repository.js';
import { calculateEstimatedCost } from '../config/modelPricing.js';

export async function recordModelUsage({
  requestId,
  userId,
  operationType,
  modelName,
  promptVersionId = null,
  generationBatchId = null,
  evaluationRunId = null,
  automationRunId = null,
  inputTokens = null,
  outputTokens = null,
  cachedTokens = null,
  latencyMs = null,
  status = 'succeeded'
}) {
  const totalTokens =
    inputTokens !== null && inputTokens !== undefined && outputTokens !== null && outputTokens !== undefined
      ? Number(inputTokens) + Number(outputTokens)
      : null;

  let pricingRow = null;
  try {
    pricingRow = await analyticsRepository.findActivePricingForModel(modelName);
  } catch {
    pricingRow = null;
  }

  const { estimatedCost, currency, pricingVersionId } = calculateEstimatedCost({
    inputTokens,
    outputTokens,
    pricingRow
  });

  return analyticsRepository.insertAiUsageRecord({
    requestId,
    userId,
    operationType,
    modelName,
    promptVersionId,
    generationBatchId,
    evaluationRunId,
    automationRunId,
    inputTokens,
    outputTokens,
    totalTokens,
    cachedTokens,
    estimatedCost,
    costCurrency: currency,
    pricingVersionId,
    latencyMs,
    status
  });
}
