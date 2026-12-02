import { query } from '../config/db.js';

export async function findBatchByRequestId(userId, requestId) {
  const sql = `
    SELECT id, user_id, document_id, request_id, assessment_title, document_version,
           source_content_hash, configuration, status, requested_count, generated_count,
           model_name, prompt_version, input_tokens, output_tokens, latency_ms,
           error_code, created_at, started_at, completed_at
    FROM generation_batches
    WHERE user_id = $1 AND request_id = $2;
  `;
  const result = await query(sql, [userId, requestId]);
  return result.rows[0] || null;
}

export async function findBatchById(batchId, userId) {
  const sql = `
    SELECT gb.id, gb.user_id, gb.document_id, gb.request_id, gb.assessment_title,
           gb.document_version, gb.source_content_hash, gb.configuration, gb.status,
           gb.requested_count, gb.generated_count, gb.model_name, gb.prompt_version,
           gb.input_tokens, gb.output_tokens, gb.latency_ms, gb.error_code,
           gb.created_at, gb.started_at, gb.completed_at,
           gss.document_title
    FROM generation_batches gb
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    WHERE gb.id = $1 AND gb.user_id = $2;
  `;
  const result = await query(sql, [batchId, userId]);
  return result.rows[0] || null;
}

export async function createBatch(dbClient, {
  userId,
  documentId,
  requestId,
  assessmentTitle,
  documentVersion,
  sourceContentHash,
  configuration,
  requestedCount,
  modelName,
  promptVersion
}) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO generation_batches (
      user_id, document_id, request_id, assessment_title, document_version,
      source_content_hash, configuration, status, requested_count,
      model_name, prompt_version, started_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, 'processing', $8, $9, $10, NOW())
    RETURNING id, user_id, document_id, request_id, assessment_title, document_version,
              source_content_hash, configuration, status, requested_count, generated_count,
              model_name, prompt_version, input_tokens, output_tokens, latency_ms,
              error_code, created_at, started_at, completed_at;
  `;
  const result = await runner.query(sql, [
    userId,
    documentId,
    requestId,
    assessmentTitle,
    documentVersion,
    sourceContentHash,
    JSON.stringify(configuration),
    requestedCount,
    modelName,
    promptVersion
  ]);
  return result.rows[0];
}

export async function finalizeBatchCompleted(dbClient, {
  batchId,
  generatedCount,
  inputTokens,
  outputTokens,
  latencyMs
}) {
  const runner = dbClient || { query };
  const sql = `
    UPDATE generation_batches
    SET status = 'completed',
        generated_count = $2,
        input_tokens = $3,
        output_tokens = $4,
        latency_ms = $5,
        error_code = NULL,
        completed_at = NOW()
    WHERE id = $1 AND status IN ('pending', 'processing')
    RETURNING id, user_id, document_id, request_id, assessment_title, document_version,
              source_content_hash, configuration, status, requested_count, generated_count,
              model_name, prompt_version, input_tokens, output_tokens, latency_ms,
              error_code, created_at, started_at, completed_at;
  `;
  const result = await runner.query(sql, [batchId, generatedCount, inputTokens, outputTokens, latencyMs]);
  return result.rows[0] || null;
}

export async function finalizeBatchTerminal(dbClient, {
  batchId,
  status,
  errorCode = null,
  inputTokens = null,
  outputTokens = null,
  latencyMs = null
}) {
  const runner = dbClient || { query };
  const sql = `
    UPDATE generation_batches
    SET status = $2,
        error_code = $3,
        input_tokens = $4,
        output_tokens = $5,
        latency_ms = $6,
        completed_at = NOW()
    WHERE id = $1
    RETURNING id, user_id, document_id, request_id, assessment_title, document_version,
              source_content_hash, configuration, status, requested_count, generated_count,
              model_name, prompt_version, input_tokens, output_tokens, latency_ms,
              error_code, created_at, started_at, completed_at;
  `;
  const result = await runner.query(sql, [batchId, status, errorCode, inputTokens, outputTokens, latencyMs]);
  return result.rows[0] || null;
}

export async function listBatches({ userId, search, status, documentId, page = 1, limit = 12, sort = 'created_desc' }) {
  const conditions = ['gb.user_id = $1'];
  const values = [userId];
  let idx = 2;

  if (status && status !== 'all') {
    conditions.push(`gb.status = $${idx}`);
    values.push(status);
    idx++;
  }

  if (documentId) {
    conditions.push(`gb.document_id = $${idx}`);
    values.push(documentId);
    idx++;
  }

  if (search) {
    conditions.push(`(gb.assessment_title ILIKE $${idx} OR gss.document_title ILIKE $${idx})`);
    values.push(`%${search}%`);
    idx++;
  }

  const whereClause = conditions.join(' AND ');

  const countSql = `
    SELECT COUNT(*)::int AS total
    FROM generation_batches gb
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    WHERE ${whereClause};
  `;
  const countResult = await query(countSql, values);
  const total = countResult.rows[0]?.total || 0;

  const orderBy = sort === 'created_asc' ? 'gb.created_at ASC' : 'gb.created_at DESC';
  const offset = (page - 1) * limit;

  const selectSql = `
    SELECT gb.id, gb.user_id, gb.document_id, gb.request_id, gb.assessment_title,
           gb.document_version, gb.configuration, gb.status, gb.requested_count,
           gb.generated_count, gb.model_name, gb.prompt_version, gb.input_tokens,
           gb.output_tokens, gb.latency_ms, gb.error_code, gb.created_at,
           gb.started_at, gb.completed_at, gss.document_title
    FROM generation_batches gb
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    WHERE ${whereClause}
    ORDER BY ${orderBy}
    LIMIT $${idx} OFFSET $${idx + 1};
  `;
  const rowsResult = await query(selectSql, [...values, limit, offset]);

  return {
    batches: rowsResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function countActiveProcessingJobs(userId) {
  const sql = `
    SELECT COUNT(*)::int AS active_count
    FROM generation_batches
    WHERE user_id = $1 AND status = 'processing' AND started_at > NOW() - INTERVAL '5 minutes';
  `;
  const result = await query(sql, [userId]);
  return result.rows[0]?.active_count || 0;
}

export async function reserveDailyBatchQuota(dbClient, userId, dailyLimit) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO ai_daily_usage (usage_date, user_id, batches_count, tokens_used)
    VALUES (CURRENT_DATE, $1, 1, 0)
    ON CONFLICT (usage_date, user_id)
    DO UPDATE SET batches_count = ai_daily_usage.batches_count + 1, updated_at = NOW()
    WHERE ai_daily_usage.batches_count < $2
    RETURNING batches_count, tokens_used;
  `;
  const result = await runner.query(sql, [userId, dailyLimit]);
  return result.rows[0] || null;
}

export async function addDailyTokens(userId, tokens) {
  if (!tokens || tokens <= 0) return;
  const sql = `
    UPDATE ai_daily_usage
    SET tokens_used = tokens_used + $2, updated_at = NOW()
    WHERE usage_date = CURRENT_DATE AND user_id = $1;
  `;
  await query(sql, [userId, tokens]);
}

export async function getGlobalDailyTokens() {
  const sql = `
    SELECT COALESCE(SUM(tokens_used), 0)::int AS total_tokens
    FROM ai_daily_usage
    WHERE usage_date = CURRENT_DATE;
  `;
  const result = await query(sql);
  return result.rows[0]?.total_tokens || 0;
}
