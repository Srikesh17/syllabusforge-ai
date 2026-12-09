import { query } from '../config/db.js';

export async function insertProductEvent({
  eventKey,
  userId,
  eventType,
  entityType = null,
  entityId = null,
  eventSource = 'server',
  metadata = {}
}) {
  const sql = `
    INSERT INTO product_events (
      event_key, user_id, event_type, entity_type, entity_id, event_source, metadata
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (event_key) DO NOTHING
    RETURNING *;
  `;
  const result = await query(sql, [
    eventKey,
    userId,
    eventType,
    entityType,
    entityId,
    eventSource,
    JSON.stringify(metadata)
  ]);
  return result.rows[0] || null;
}

export async function insertAiUsageRecord({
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
  totalTokens = null,
  cachedTokens = null,
  estimatedCost = null,
  costCurrency = null,
  pricingVersionId = null,
  latencyMs = null,
  status = 'succeeded'
}) {
  const sql = `
    INSERT INTO ai_usage_records (
      request_id, user_id, operation_type, model_name, prompt_version_id,
      generation_batch_id, evaluation_run_id, automation_run_id,
      input_tokens, output_tokens, total_tokens, cached_tokens,
      estimated_cost, cost_currency, pricing_version_id, latency_ms, status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    ON CONFLICT (request_id) DO NOTHING
    RETURNING *;
  `;
  const result = await query(sql, [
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
    costCurrency,
    pricingVersionId,
    latencyMs,
    status
  ]);
  return result.rows[0] || null;
}

export async function findActivePricingForModel(modelName) {
  const sql = `
    SELECT *
    FROM model_pricing_versions
    WHERE model_name = $1 AND (effective_until IS NULL OR effective_until > NOW())
    ORDER BY effective_from DESC
    LIMIT 1;
  `;
  const result = await query(sql, [modelName]);
  return result.rows[0] || null;
}

export async function fetchAnalyticsOverview(userId, { fromDate, toDate }) {
  const sql = `
    WITH scoped_batches AS (
      SELECT id, status, created_at
      FROM generation_batches
      WHERE user_id = $1 AND created_at >= $2 AND created_at <= $3
    ),
    scoped_questions AS (
      SELECT q.id, q.question_type, q.difficulty, q.bloom_level, q.topic,
             q.active_revision_id, q.created_at,
             COALESCE(qrs.review_status, 'pending_review') AS review_status,
             COALESCE(qrs.has_human_edits, FALSE) AS has_human_edits,
             COALESCE(qrs.active_review_seconds, 0) AS active_review_seconds
      FROM questions q
      INNER JOIN generation_batches gb ON gb.id = q.batch_id
      LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
      WHERE gb.user_id = $1 AND q.created_at >= $2 AND q.created_at <= $3
    ),
    latest_audits AS (
      SELECT DISTINCT ON (qr.question_id)
             qr.question_id, ar.overall_score, ar.quality_outcome, ar.latency_ms
      FROM audit_reports ar
      INNER JOIN question_revisions qr ON qr.id = ar.question_revision_id
      INNER JOIN scoped_questions sq ON sq.id = qr.question_id
      ORDER BY qr.question_id, ar.created_at DESC
    )
    SELECT
      (SELECT COUNT(*)::int FROM scoped_batches) AS total_batches,
      (SELECT COUNT(*)::int FROM scoped_questions) AS total_questions,
      (SELECT COUNT(*)::int FROM latest_audits) AS audited_questions,
      (SELECT COUNT(*)::int FROM latest_audits WHERE quality_outcome = 'passed') AS audit_passed_questions,
      (SELECT COUNT(*)::int FROM latest_audits WHERE quality_outcome = 'critical_issues') AS audit_critical_questions,
      (SELECT COUNT(*)::int FROM scoped_questions WHERE review_status = 'approved') AS approved_questions,
      (SELECT COUNT(*)::int FROM scoped_questions WHERE review_status = 'rejected') AS rejected_questions,
      (SELECT COUNT(*)::int FROM scoped_questions WHERE review_status = 'pending_review') AS pending_review_questions,
      (SELECT COUNT(*)::int FROM scoped_questions WHERE review_status = 'changes_requested') AS changes_requested_questions,
      (SELECT COUNT(*)::int FROM scoped_questions WHERE review_status = 'approved' AND has_human_edits = TRUE) AS approved_with_human_edits,
      (SELECT COUNT(*)::int FROM assessment_versions WHERE user_id = $1 AND published_at >= $2 AND published_at <= $3) AS published_assessments,
      (SELECT COUNT(*)::int FROM assessment_exports WHERE user_id = $1 AND status = 'completed' AND created_at >= $2 AND created_at <= $3) AS completed_exports,
      (SELECT COUNT(*)::int FROM assessment_exports WHERE user_id = $1 AND created_at >= $2 AND created_at <= $3) AS total_exports;
  `;
  const result = await query(sql, [userId, fromDate, toDate]);
  return result.rows[0] || {};
}

export async function fetchDailyGenerationTrend(userId, { fromDate, toDate }) {
  const sql = `
    SELECT DATE(q.created_at AT TIME ZONE 'UTC') AS day,
           COUNT(*)::int AS generated_count,
           COUNT(CASE WHEN qrs.review_status = 'approved' THEN 1 END)::int AS approved_count,
           COUNT(CASE WHEN qrs.review_status = 'rejected' THEN 1 END)::int AS rejected_count
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    WHERE gb.user_id = $1 AND q.created_at >= $2 AND q.created_at <= $3
    GROUP BY DATE(q.created_at AT TIME ZONE 'UTC')
    ORDER BY day ASC;
  `;
  const result = await query(sql, [userId, fromDate, toDate]);
  return result.rows;
}

export async function fetchCoverageBreakdown(userId, { fromDate, toDate }) {
  const sql = `
    SELECT q.topic, q.question_type, q.difficulty, q.bloom_level,
           COALESCE(qrs.review_status, 'pending_review') AS review_status,
           COUNT(*)::int AS count
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    WHERE gb.user_id = $1 AND q.created_at >= $2 AND q.created_at <= $3
    GROUP BY q.topic, q.question_type, q.difficulty, q.bloom_level, COALESCE(qrs.review_status, 'pending_review');
  `;
  const result = await query(sql, [userId, fromDate, toDate]);
  return result.rows;
}

export async function fetchUsageBreakdown(userId, { fromDate, toDate }) {
  const sql = `
    SELECT operation_type, model_name,
           COUNT(*)::int AS request_count,
           SUM(COALESCE(input_tokens, 0))::int AS input_tokens,
           SUM(COALESCE(output_tokens, 0))::int AS output_tokens,
           SUM(COALESCE(total_tokens, 0))::int AS total_tokens,
           SUM(COALESCE(estimated_cost, 0))::numeric AS estimated_cost,
           AVG(latency_ms)::numeric AS avg_latency_ms
    FROM ai_usage_records
    WHERE user_id = $1 AND created_at >= $2 AND created_at <= $3
    GROUP BY operation_type, model_name
    ORDER BY operation_type ASC;
  `;
  const result = await query(sql, [userId, fromDate, toDate]);
  return result.rows;
}

export async function fetchReviewSessionDurations(userId, { fromDate, toDate }) {
  const sql = `
    SELECT rs.active_seconds, rs.status, q.question_type, q.difficulty
    FROM review_sessions rs
    INNER JOIN questions q ON q.id = rs.question_id
    WHERE rs.user_id = $1 AND rs.started_at >= $2 AND rs.started_at <= $3 AND rs.active_seconds > 0;
  `;
  const result = await query(sql, [userId, fromDate, toDate]);
  return result.rows;
}

export async function fetchAuditIssueBreakdown(userId, { fromDate, toDate }) {
  const sql = `
    SELECT ai.category, ai.severity, COUNT(*)::int AS count
    FROM audit_issues ai
    INNER JOIN audit_reports ar ON ar.id = ai.audit_report_id
    INNER JOIN question_revisions qr ON qr.id = ar.question_revision_id
    INNER JOIN questions q ON q.id = qr.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    WHERE gb.user_id = $1 AND ar.created_at >= $2 AND ar.created_at <= $3
    GROUP BY ai.category, ai.severity
    ORDER BY count DESC;
  `;
  const result = await query(sql, [userId, fromDate, toDate]);
  return result.rows;
}

export async function fetchRegenerationMetrics(userId, { fromDate, toDate }) {
  const sql = `
    SELECT
      COUNT(*)::int AS total_attempts,
      COUNT(DISTINCT question_id)::int AS questions_regenerated,
      COUNT(CASE WHEN status = 'completed' THEN 1 END)::int AS succeeded_attempts,
      COUNT(CASE WHEN status = 'failed' THEN 1 END)::int AS failed_attempts,
      AVG(latency_ms)::numeric AS avg_latency_ms
    FROM regeneration_attempts
    WHERE user_id = $1 AND created_at >= $2 AND created_at <= $3;
  `;
  const result = await query(sql, [userId, fromDate, toDate]);
  return result.rows[0] || {};
}

export async function fetchCohortFunnel(userId, { fromDate, toDate }) {
  const sql = `
    WITH cohort AS (
      SELECT q.id, q.active_revision_id,
             COALESCE(qrs.review_status, 'pending_review') AS review_status
      FROM questions q
      INNER JOIN generation_batches gb ON gb.id = q.batch_id
      LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
      WHERE gb.user_id = $1 AND q.created_at >= $2 AND q.created_at <= $3
    )
    SELECT
      (SELECT COUNT(*)::int FROM cohort) AS generated,
      (SELECT COUNT(DISTINCT c.id)::int FROM cohort c
       INNER JOIN question_revisions qr ON qr.question_id = c.id
       INNER JOIN audit_reports ar ON ar.question_revision_id = qr.id) AS audited,
      (SELECT COUNT(DISTINCT c.id)::int FROM cohort c
       INNER JOIN question_revisions qr ON qr.question_id = c.id
       INNER JOIN audit_reports ar ON ar.question_revision_id = qr.id
       WHERE ar.quality_outcome = 'passed') AS ai_passed,
      (SELECT COUNT(*)::int FROM cohort WHERE review_status IN ('approved', 'rejected', 'changes_requested')) AS human_reviewed,
      (SELECT COUNT(*)::int FROM cohort WHERE review_status = 'approved') AS human_approved,
      (SELECT COUNT(DISTINCT c.id)::int FROM cohort c
       INNER JOIN assessment_version_items avi ON avi.question_id = c.id) AS published;
  `;
  const result = await query(sql, [userId, fromDate, toDate]);
  return result.rows[0] || {};
}
