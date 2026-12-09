import crypto from 'node:crypto';
import { query } from '../config/db.js';

export async function createBenchmark(userId, {
  benchmarkGroupId,
  workflowType,
  sourceSnapshotId = null,
  taskConfiguration = {},
  requestedQuestionCount,
  measurementMethod = 'instrumented'
}) {
  const groupId = benchmarkGroupId || crypto.randomUUID();
  const sql = `
    INSERT INTO productivity_benchmarks (
      user_id, benchmark_group_id, workflow_type, source_snapshot_id,
      task_configuration, requested_question_count, measurement_method, status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, 'draft')
    RETURNING *;
  `;
  const result = await query(sql, [
    userId,
    groupId,
    workflowType,
    sourceSnapshotId,
    JSON.stringify(taskConfiguration),
    requestedQuestionCount,
    measurementMethod
  ]);
  return result.rows[0];
}

export async function listBenchmarks(userId) {
  const sql = `
    SELECT *
    FROM productivity_benchmarks
    WHERE user_id = $1
    ORDER BY created_at DESC;
  `;
  const result = await query(sql, [userId]);
  return result.rows;
}

export async function findBenchmarkById(benchmarkId, userId) {
  const sql = `
    SELECT *
    FROM productivity_benchmarks
    WHERE id = $1 AND user_id = $2;
  `;
  const result = await query(sql, [benchmarkId, userId]);
  return result.rows[0] || null;
}

export async function startBenchmark(benchmarkId, userId) {
  const sql = `
    UPDATE productivity_benchmarks
    SET status = 'running',
        started_at = COALESCE(started_at, NOW())
    WHERE id = $1 AND user_id = $2
    RETURNING *;
  `;
  const result = await query(sql, [benchmarkId, userId]);
  return result.rows[0] || null;
}

export async function finishBenchmark(benchmarkId, userId, {
  approvedQuestionCount,
  activeDurationSeconds,
  elapsedDurationSeconds,
  qualityEvaluation = {}
}) {
  const sql = `
    UPDATE productivity_benchmarks
    SET status = 'completed',
        approved_question_count = $3,
        active_duration_seconds = $4,
        elapsed_duration_seconds = COALESCE($5, $4),
        quality_evaluation = $6,
        completed_at = NOW()
    WHERE id = $1 AND user_id = $2
    RETURNING *;
  `;
  const result = await query(sql, [
    benchmarkId,
    userId,
    approvedQuestionCount,
    activeDurationSeconds,
    elapsedDurationSeconds || activeDurationSeconds,
    JSON.stringify(qualityEvaluation)
  ]);
  return result.rows[0] || null;
}
