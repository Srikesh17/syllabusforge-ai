import { query } from '../config/db.js';

export async function findRunByRequestId(requestId) {
  const sql = `SELECT * FROM automation_runs WHERE request_id = $1;`;
  const result = await query(sql, [requestId]);
  return result.rows[0] || null;
}

export async function countDailyRuns(userId) {
  const sql = `
    SELECT COUNT(*)::int AS count
    FROM automation_runs
    WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '24 hours';
  `;
  const result = await query(sql, [userId]);
  return result.rows[0]?.count || 0;
}

export async function countActiveRuns(userId) {
  const sql = `
    SELECT COUNT(*)::int AS count
    FROM automation_runs
    WHERE user_id = $1 AND status IN ('queued', 'running', 'awaiting_generation', 'awaiting_audit', 'regenerating');
  `;
  const result = await query(sql, [userId]);
  return result.rows[0]?.count || 0;
}

export async function createRun({
  automationConfigId,
  userId,
  requestId,
  scheduledOccurrenceAt = null,
  triggerType,
  sourceSnapshotId = null,
  status = 'queued'
}) {
  const sql = `
    INSERT INTO automation_runs (
      automation_config_id, user_id, request_id, scheduled_occurrence_at,
      trigger_type, source_snapshot_id, status, started_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
    ON CONFLICT (automation_config_id, scheduled_occurrence_at) DO NOTHING
    RETURNING *;
  `;
  const result = await query(sql, [
    automationConfigId,
    userId,
    requestId,
    scheduledOccurrenceAt,
    triggerType,
    sourceSnapshotId,
    status
  ]);
  return result.rows[0] || null;
}

export async function updateRun(runId, updates) {
  const fields = [];
  const values = [runId];
  let idx = 2;

  const map = {
    status: 'status',
    generationBatchId: 'generation_batch_id',
    externalExecutionId: 'external_execution_id',
    errorCategory: 'error_category',
    completedAt: 'completed_at'
  };

  for (const [k, col] of Object.entries(map)) {
    if (updates[k] !== undefined) {
      fields.push(`${col} = $${idx}`);
      values.push(updates[k]);
      idx++;
    }
  }
  if (updates.resultSummary !== undefined) {
    fields.push(`result_summary = $${idx}`);
    values.push(JSON.stringify(updates.resultSummary));
    idx++;
  }

  if (fields.length === 0) return null;

  const sql = `
    UPDATE automation_runs
    SET ${fields.join(', ')}
    WHERE id = $1
    RETURNING *;
  `;
  const result = await query(sql, values);
  return result.rows[0] || null;
}

export async function listRuns(userId, filters = {}) {
  const { status = 'all', page = 1, limit = 20 } = filters;
  const conditions = ['ar.user_id = $1'];
  const values = [userId];
  let idx = 2;

  if (status && status !== 'all') {
    conditions.push(`ar.status = $${idx}`);
    values.push(status);
    idx++;
  }

  const whereClause = conditions.join(' AND ');
  const countSql = `SELECT COUNT(*)::int AS total FROM automation_runs ar WHERE ${whereClause};`;
  const countRes = await query(countSql, values);
  const total = countRes.rows[0]?.total || 0;

  const offset = (page - 1) * limit;
  const sql = `
    SELECT ar.*, ac.name AS automation_name, ac.workflow_type
    FROM automation_runs ar
    INNER JOIN automation_configs ac ON ac.id = ar.automation_config_id
    WHERE ${whereClause}
    ORDER BY ar.created_at DESC
    LIMIT $${idx} OFFSET $${idx + 1};
  `;
  const rowsRes = await query(sql, [...values, limit, offset]);

  return {
    runs: rowsRes.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
}

export async function findRunById(runId, userId = null) {
  const sql = userId
    ? `SELECT ar.*, ac.name AS automation_name, ac.workflow_type, ac.source_document_id, ac.generation_configuration
       FROM automation_runs ar
       INNER JOIN automation_configs ac ON ac.id = ar.automation_config_id
       WHERE ar.id = $1 AND ar.user_id = $2;`
    : `SELECT ar.*, ac.name AS automation_name, ac.workflow_type, ac.source_document_id, ac.generation_configuration
       FROM automation_runs ar
       INNER JOIN automation_configs ac ON ac.id = ar.automation_config_id
       WHERE ar.id = $1;`;
  const result = await query(sql, userId ? [runId, userId] : [runId]);
  return result.rows[0] || null;
}

export async function upsertRunStep({
  automationRunId,
  stepKey,
  attemptNumber = 1,
  status,
  relatedEntityId = null,
  safeResultSummary = {},
  errorCategory = null
}) {
  const sql = `
    INSERT INTO automation_run_steps (
      automation_run_id, step_key, attempt_number, status, related_entity_id, safe_result_summary, error_category,
      completed_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $4 IN ('completed', 'failed', 'skipped') THEN NOW() ELSE NULL END)
    ON CONFLICT (automation_run_id, step_key, attempt_number)
    DO UPDATE SET
      status = EXCLUDED.status,
      related_entity_id = COALESCE(EXCLUDED.related_entity_id, automation_run_steps.related_entity_id),
      safe_result_summary = EXCLUDED.safe_result_summary,
      error_category = EXCLUDED.error_category,
      completed_at = CASE WHEN EXCLUDED.status IN ('completed', 'failed', 'skipped') THEN NOW() ELSE NULL END
    RETURNING *;
  `;
  const result = await query(sql, [
    automationRunId,
    stepKey,
    attemptNumber,
    status,
    relatedEntityId,
    JSON.stringify(safeResultSummary),
    errorCategory
  ]);
  return result.rows[0];
}

export async function listRunSteps(runId) {
  const sql = `
    SELECT *
    FROM automation_run_steps
    WHERE automation_run_id = $1
    ORDER BY started_at ASC;
  `;
  const result = await query(sql, [runId]);
  return result.rows;
}
