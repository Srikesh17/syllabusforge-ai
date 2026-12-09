import { ApiError } from '../utils/ApiError.js';
import * as benchmarkRepository from '../repositories/benchmark.repository.js';

export async function createBenchmarkSession(userId, payload) {
  return benchmarkRepository.createBenchmark(userId, payload);
}

export async function listBenchmarkSessions(userId) {
  return benchmarkRepository.listBenchmarks(userId);
}

export async function getBenchmarkSession(userId, benchmarkId) {
  const row = await benchmarkRepository.findBenchmarkById(benchmarkId, userId);
  if (!row) {
    throw new ApiError(404, 'Productivity benchmark not found or access denied.');
  }
  return row;
}

export async function startBenchmarkSession(userId, benchmarkId) {
  const row = await benchmarkRepository.startBenchmark(benchmarkId, userId);
  if (!row) {
    throw new ApiError(404, 'Productivity benchmark not found or access denied.');
  }
  return row;
}

export async function finishBenchmarkSession(userId, benchmarkId, payload) {
  const row = await benchmarkRepository.finishBenchmark(benchmarkId, userId, payload);
  if (!row) {
    throw new ApiError(404, 'Productivity benchmark not found or access denied.');
  }
  return row;
}

export async function compareBenchmarks(userId) {
  const all = await benchmarkRepository.listBenchmarks(userId);
  const completed = all.filter((b) => b.status === 'completed');

  const groups = new Map();
  for (const b of completed) {
    const g = groups.get(b.benchmark_group_id) || { manual: null, aiAssisted: null };
    if (b.workflow_type === 'manual') g.manual = b;
    if (b.workflow_type === 'ai_assisted') g.aiAssisted = b;
    groups.set(b.benchmark_group_id, g);
  }

  const pairedComparisons = [];
  for (const [groupId, pair] of groups.entries()) {
    if (!pair.manual || !pair.aiAssisted) continue;
    const manualSec = Number(pair.manual.active_duration_seconds);
    const aiSec = Number(pair.aiAssisted.active_duration_seconds);
    const timeSavedSeconds = manualSec - aiSec;
    const timeSavingPct = manualSec > 0 ? Number(((timeSavedSeconds / manualSec) * 100).toFixed(2)) : null;

    pairedComparisons.push({
      benchmarkGroupId: groupId,
      manualDurationSeconds: manualSec,
      aiAssistedDurationSeconds: aiSec,
      timeSavedSeconds,
      timeSavingPercentage: timeSavingPct,
      manualApprovedCount: pair.manual.approved_question_count,
      aiAssistedApprovedCount: pair.aiAssisted.approved_question_count
    });
  }

  return {
    pairedComparisons,
    totalCompletedSessions: completed.length,
    hasValidManualBaseline: pairedComparisons.length > 0
  };
}
