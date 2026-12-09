import { evaluationConfig } from '../config/evaluation.js';
import { isGeminiConfigured } from '../config/gemini.js';
import { ApiError } from '../utils/ApiError.js';
import { safeRate } from '../utils/metricCalculations.js';
import { serializeCsvTable } from '../utils/csvSanitizer.js';
import * as evaluationRepository from '../repositories/evaluation.repository.js';
import { executeEvaluationRunAsync, requestRunCancellation } from './evaluationRunner.service.js';
import { recordProductEvent } from './telemetry.service.js';

export async function listDatasets() {
  return evaluationRepository.listDatasets();
}

export async function getDatasetDetail(datasetId) {
  const dataset = await evaluationRepository.findDatasetById(datasetId);
  if (!dataset) {
    throw new ApiError(404, 'Evaluation dataset not found.');
  }
  const cases = await evaluationRepository.listCasesByDatasetId(datasetId, 100);
  return { dataset, cases };
}

export async function startEvaluationRun(userId, payload) {
  const existing = await evaluationRepository.findRunByRequestId(payload.requestId);
  if (existing) {
    return { run: existing, deduplicated: true };
  }

  const dataset = await evaluationRepository.findDatasetById(payload.datasetId);
  if (!dataset) {
    throw new ApiError(404, 'Evaluation dataset not found.');
  }

  const caseLimit = Math.min(payload.caseLimit || 20, evaluationConfig.maxCases);
  const dailyCalls = await evaluationRepository.countDailyEvaluationCalls();
  if (dailyCalls + caseLimit > evaluationConfig.dailyCallLimit) {
    throw new ApiError(
      429,
      `Daily evaluation call budget (${evaluationConfig.dailyCallLimit}) exceeded.`,
      'EVALUATION_BUDGET_EXCEEDED'
    );
  }

  const cases = await evaluationRepository.listCasesByDatasetId(payload.datasetId, caseLimit);
  const run = await evaluationRepository.createEvaluationRun({
    requestId: payload.requestId,
    createdBy: userId,
    datasetId: payload.datasetId,
    evaluationMode: payload.mode,
    generatorPromptVersionId: payload.generatorPromptVersionId || null,
    criticPromptVersionId: payload.criticPromptVersionId || null,
    isMock: !isGeminiConfigured(),
    requestedCaseCount: cases.length
  });

  await recordProductEvent({
    eventKey: `evaluation_started:${run.id}`,
    userId,
    eventType: 'evaluation_started',
    entityType: 'evaluation_run',
    entityId: run.id,
    metadata: { mode: payload.mode, questionCount: cases.length }
  });

  setImmediate(() => {
    executeEvaluationRunAsync(run, cases, userId);
  });

  return { run, deduplicated: false };
}

export async function listEvaluationRuns() {
  return evaluationRepository.listEvaluationRuns();
}

export async function getEvaluationRunDetail(runId) {
  const run = await evaluationRepository.findEvaluationRunById(runId);
  if (!run) {
    throw new ApiError(404, 'Evaluation run not found.');
  }
  const results = await evaluationRepository.listResultsByRunId(runId);
  const completed = results.filter((r) => r.status === 'completed');
  const schemaValidCount = completed.filter((r) => r.deterministic_results?.schemaValid).length;
  const sourceValidCount = completed.filter((r) => r.deterministic_results?.sourceRefValid).length;

  return {
    run,
    summary: {
      totalResults: results.length,
      completedResults: completed.length,
      schemaValidityRate: safeRate(schemaValidCount, completed.length),
      sourceReferenceValidityRate: safeRate(sourceValidCount, completed.length)
    },
    results
  };
}

export async function cancelEvaluationRun(runId) {
  const run = await evaluationRepository.findEvaluationRunById(runId);
  if (!run) {
    throw new ApiError(404, 'Evaluation run not found.');
  }
  requestRunCancellation(runId);
  const updated = await evaluationRepository.updateEvaluationRunStatus(runId, {
    status: 'cancelled',
    completedCaseCount: run.completed_case_count,
    failedCaseCount: run.failed_case_count,
    completedAt: new Date().toISOString()
  });
  return updated;
}

export async function exportEvaluationRun(runId, format = 'json') {
  const detail = await getEvaluationRunDetail(runId);
  if (format === 'csv') {
    const headers = ['case_key', 'variant', 'status', 'schema_valid', 'source_ref_valid', 'latency_ms'];
    const rows = detail.results.map((r) => [
      r.case_key,
      r.evaluation_variant,
      r.status,
      r.deterministic_results?.schemaValid ?? '',
      r.deterministic_results?.sourceRefValid ?? '',
      r.latency_ms ?? ''
    ]);
    return {
      contentType: 'text/csv; charset=utf-8',
      filename: `evaluation-run-${runId}.csv`,
      buffer: Buffer.from(serializeCsvTable(headers, rows), 'utf8')
    };
  }
  return {
    contentType: 'application/json; charset=utf-8',
    filename: `evaluation-run-${runId}.json`,
    buffer: Buffer.from(JSON.stringify(detail, null, 2), 'utf8')
  };
}
