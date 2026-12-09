import { query } from '../config/db.js';

export async function upsertDataset({
  datasetKey,
  version,
  name,
  description,
  verificationStatus,
  contentHash,
  createdBy = null
}) {
  const sql = `
    INSERT INTO evaluation_datasets (
      dataset_key, version, name, description, verification_status, content_hash, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (dataset_key, version)
    DO UPDATE SET
      name = EXCLUDED.name,
      description = EXCLUDED.description,
      verification_status = EXCLUDED.verification_status,
      content_hash = EXCLUDED.content_hash
    RETURNING *;
  `;
  const result = await query(sql, [
    datasetKey,
    version,
    name,
    description,
    verificationStatus,
    contentHash,
    createdBy
  ]);
  return result.rows[0];
}

export async function upsertEvaluationCase({
  datasetId,
  caseKey,
  sourceSnapshot,
  taskSpecification,
  expectedOutcome,
  evaluationRubric = {},
  verificationStatus = 'human_verified'
}) {
  const sql = `
    INSERT INTO evaluation_cases (
      dataset_id, case_key, source_snapshot, task_specification,
      expected_outcome, evaluation_rubric, verification_status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (dataset_id, case_key)
    DO UPDATE SET
      source_snapshot = EXCLUDED.source_snapshot,
      task_specification = EXCLUDED.task_specification,
      expected_outcome = EXCLUDED.expected_outcome,
      evaluation_rubric = EXCLUDED.evaluation_rubric,
      verification_status = EXCLUDED.verification_status
    RETURNING *;
  `;
  const result = await query(sql, [
    datasetId,
    caseKey,
    JSON.stringify(sourceSnapshot),
    JSON.stringify(taskSpecification),
    JSON.stringify(expectedOutcome),
    JSON.stringify(evaluationRubric),
    verificationStatus
  ]);
  return result.rows[0];
}

export async function listDatasets() {
  const sql = `
    SELECT d.*, COUNT(ec.id)::int AS case_count
    FROM evaluation_datasets d
    LEFT JOIN evaluation_cases ec ON ec.dataset_id = d.id
    GROUP BY d.id
    ORDER BY d.created_at DESC;
  `;
  const result = await query(sql);
  return result.rows;
}

export async function findDatasetById(datasetId) {
  const sql = `SELECT * FROM evaluation_datasets WHERE id = $1;`;
  const result = await query(sql, [datasetId]);
  return result.rows[0] || null;
}

export async function listCasesByDatasetId(datasetId, limit = 40) {
  const sql = `
    SELECT *
    FROM evaluation_cases
    WHERE dataset_id = $1
    ORDER BY case_key ASC
    LIMIT $2;
  `;
  const result = await query(sql, [datasetId, limit]);
  return result.rows;
}

export async function findRunByRequestId(requestId) {
  const sql = `SELECT * FROM evaluation_runs WHERE request_id = $1;`;
  const result = await query(sql, [requestId]);
  return result.rows[0] || null;
}

export async function createEvaluationRun({
  requestId,
  createdBy,
  datasetId,
  evaluationMode,
  generatorPromptVersionId = null,
  criticPromptVersionId = null,
  modelConfiguration = {},
  evaluationConfiguration = {},
  isMock = false,
  requestedCaseCount = 0
}) {
  const sql = `
    INSERT INTO evaluation_runs (
      request_id, created_by, dataset_id, evaluation_mode,
      generator_prompt_version_id, critic_prompt_version_id,
      model_configuration, evaluation_configuration,
      status, is_mock, requested_case_count, started_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'running', $9, $10, NOW())
    RETURNING *;
  `;
  const result = await query(sql, [
    requestId,
    createdBy,
    datasetId,
    evaluationMode,
    generatorPromptVersionId,
    criticPromptVersionId,
    JSON.stringify(modelConfiguration),
    JSON.stringify(evaluationConfiguration),
    isMock,
    requestedCaseCount
  ]);
  return result.rows[0];
}

export async function updateEvaluationRunStatus(runId, { status, completedCaseCount, failedCaseCount, completedAt = null }) {
  const sql = `
    UPDATE evaluation_runs
    SET status = $2,
        completed_case_count = $3,
        failed_case_count = $4,
        completed_at = COALESCE($5, completed_at)
    WHERE id = $1
    RETURNING *;
  `;
  const result = await query(sql, [runId, status, completedCaseCount, failedCaseCount, completedAt]);
  return result.rows[0];
}

export async function listEvaluationRuns() {
  const sql = `
    SELECT er.*, ed.name AS dataset_name, ed.dataset_key, ed.version AS dataset_version
    FROM evaluation_runs er
    INNER JOIN evaluation_datasets ed ON ed.id = er.dataset_id
    ORDER BY er.created_at DESC;
  `;
  const result = await query(sql);
  return result.rows;
}

export async function findEvaluationRunById(runId) {
  const sql = `
    SELECT er.*, ed.name AS dataset_name, ed.dataset_key, ed.version AS dataset_version
    FROM evaluation_runs er
    INNER JOIN evaluation_datasets ed ON ed.id = er.dataset_id
    WHERE er.id = $1;
  `;
  const result = await query(sql, [runId]);
  return result.rows[0] || null;
}

export async function upsertEvaluationResult({
  evaluationRunId,
  evaluationCaseId,
  evaluationVariant,
  generatedContent = null,
  deterministicResults = null,
  criticFindings = null,
  referenceEvaluation = null,
  humanEvaluation = null,
  latencyMs = null,
  tokenUsage = null,
  status = 'completed',
  errorCategory = null
}) {
  const sql = `
    INSERT INTO evaluation_results (
      evaluation_run_id, evaluation_case_id, evaluation_variant,
      generated_content, deterministic_results, critic_findings,
      reference_evaluation, human_evaluation, latency_ms, token_usage,
      status, error_category
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    ON CONFLICT (evaluation_run_id, evaluation_case_id, evaluation_variant)
    DO UPDATE SET
      generated_content = EXCLUDED.generated_content,
      deterministic_results = EXCLUDED.deterministic_results,
      critic_findings = EXCLUDED.critic_findings,
      reference_evaluation = EXCLUDED.reference_evaluation,
      latency_ms = EXCLUDED.latency_ms,
      token_usage = EXCLUDED.token_usage,
      status = EXCLUDED.status,
      error_category = EXCLUDED.error_category
    RETURNING *;
  `;
  const result = await query(sql, [
    evaluationRunId,
    evaluationCaseId,
    evaluationVariant,
    generatedContent ? JSON.stringify(generatedContent) : null,
    deterministicResults ? JSON.stringify(deterministicResults) : null,
    criticFindings ? JSON.stringify(criticFindings) : null,
    referenceEvaluation ? JSON.stringify(referenceEvaluation) : null,
    humanEvaluation ? JSON.stringify(humanEvaluation) : null,
    latencyMs,
    tokenUsage ? JSON.stringify(tokenUsage) : null,
    status,
    errorCategory
  ]);
  return result.rows[0];
}

export async function listResultsByRunId(runId) {
  const sql = `
    SELECT res.*, ec.case_key, ec.verification_status, ec.expected_outcome
    FROM evaluation_results res
    INNER JOIN evaluation_cases ec ON ec.id = res.evaluation_case_id
    WHERE res.evaluation_run_id = $1
    ORDER BY ec.case_key ASC, res.evaluation_variant ASC;
  `;
  const result = await query(sql, [runId]);
  return result.rows;
}

export async function countDailyEvaluationCalls() {
  const sql = `
    SELECT COUNT(*)::int AS count
    FROM evaluation_results
    WHERE created_at >= NOW() - INTERVAL '24 hours';
  `;
  const result = await query(sql);
  return result.rows[0]?.count || 0;
}
