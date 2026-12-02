import { query } from '../config/db.js';

export async function recordAttempt({
  batchId,
  attemptNumber,
  modelName,
  promptVersion,
  status,
  errorCategory = null,
  inputTokens = null,
  outputTokens = null,
  latencyMs = null
}) {
  const sql = `
    INSERT INTO generation_attempts (
      batch_id, attempt_number, model_name, prompt_version, status,
      error_category, input_tokens, output_tokens, latency_ms
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING id, batch_id, attempt_number, status, error_category, created_at;
  `;
  const result = await query(sql, [
    batchId,
    attemptNumber,
    modelName,
    promptVersion,
    status,
    errorCategory,
    inputTokens,
    outputTokens,
    latencyMs
  ]);
  return result.rows[0];
}
