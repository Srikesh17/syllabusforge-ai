import { query } from '../config/db.js';

export async function findAttemptByRequestId(userId, requestId) {
  const sql = `
    SELECT id, user_id, question_id, source_revision_id, source_audit_report_id,
           result_revision_id, request_id, status, model_name, prompt_version,
           input_tokens, output_tokens, latency_ms, error_code, created_at, completed_at
    FROM regeneration_attempts
    WHERE user_id = $1 AND request_id = $2;
  `;
  const result = await query(sql, [userId, requestId]);
  return result.rows[0] || null;
}

export async function findAttemptById(id, userId) {
  const sql = `
    SELECT id, user_id, question_id, source_revision_id, source_audit_report_id,
           result_revision_id, request_id, status, model_name, prompt_version,
           input_tokens, output_tokens, latency_ms, error_code, created_at, completed_at
    FROM regeneration_attempts
    WHERE id = $1 AND user_id = $2;
  `;
  const result = await query(sql, [id, userId]);
  return result.rows[0] || null;
}

export async function countQuestionRegenerations(questionId) {
  const sql = `
    SELECT COUNT(*)::int AS count
    FROM regeneration_attempts
    WHERE question_id = $1 AND status IN ('processing', 'completed');
  `;
  const result = await query(sql, [questionId]);
  return result.rows[0]?.count || 0;
}

export async function countDailyUserRegenerations(userId) {
  const sql = `
    SELECT COUNT(*)::int AS count
    FROM regeneration_attempts
    WHERE user_id = $1 AND created_at >= CURRENT_DATE;
  `;
  const result = await query(sql, [userId]);
  return result.rows[0]?.count || 0;
}

export async function createAttempt(dbClient, {
  userId,
  questionId,
  sourceRevisionId,
  sourceAuditReportId,
  requestId,
  modelName,
  promptVersion
}) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO regeneration_attempts (
      user_id, question_id, source_revision_id, source_audit_report_id,
      request_id, status, model_name, prompt_version
    )
    VALUES ($1, $2, $3, $4, $5, 'processing', $6, $7)
    RETURNING id, user_id, question_id, source_revision_id, source_audit_report_id,
              result_revision_id, request_id, status, model_name, prompt_version,
              created_at;
  `;
  const result = await runner.query(sql, [
    userId,
    questionId,
    sourceRevisionId,
    sourceAuditReportId,
    requestId,
    modelName,
    promptVersion
  ]);
  return result.rows[0];
}

export async function finalizeAttemptCompleted(dbClient, {
  attemptId,
  resultRevisionId,
  inputTokens,
  outputTokens,
  latencyMs
}) {
  const runner = dbClient || { query };
  const sql = `
    UPDATE regeneration_attempts
    SET status = 'completed',
        result_revision_id = $2,
        input_tokens = $3,
        output_tokens = $4,
        latency_ms = $5,
        error_code = NULL,
        completed_at = NOW()
    WHERE id = $1
    RETURNING id, user_id, question_id, source_revision_id, source_audit_report_id,
              result_revision_id, request_id, status, model_name, prompt_version,
              input_tokens, output_tokens, latency_ms, created_at, completed_at;
  `;
  const result = await runner.query(sql, [attemptId, resultRevisionId, inputTokens, outputTokens, latencyMs]);
  return result.rows[0] || null;
}

export async function finalizeAttemptFailed(dbClient, {
  attemptId,
  errorCode,
  inputTokens = null,
  outputTokens = null,
  latencyMs = null
}) {
  const runner = dbClient || { query };
  const sql = `
    UPDATE regeneration_attempts
    SET status = 'failed',
        error_code = $2,
        input_tokens = $3,
        output_tokens = $4,
        latency_ms = $5,
        completed_at = NOW()
    WHERE id = $1
    RETURNING id, user_id, question_id, source_revision_id, source_audit_report_id,
              result_revision_id, request_id, status, error_code, created_at, completed_at;
  `;
  const result = await runner.query(sql, [attemptId, errorCode, inputTokens, outputTokens, latencyMs]);
  return result.rows[0] || null;
}
