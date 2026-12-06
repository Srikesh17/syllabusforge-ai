import { query } from '../config/db.js';

export async function createAuditReport(dbClient, {
  auditJobId,
  questionRevisionId,
  overallScore,
  qualityOutcome,
  dimensionScores,
  answerAssessment,
  summary,
  uncertainties,
  suggestedDifficulty,
  suggestedBloomLevel,
  rubricVersion,
  scoringPolicyVersion,
  criticModel,
  promptVersion,
  inputTokens,
  outputTokens,
  latencyMs
}) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO audit_reports (
      audit_job_id, question_revision_id, overall_score, quality_outcome,
      dimension_scores, answer_assessment, summary, uncertainties,
      suggested_difficulty, suggested_bloom_level, rubric_version,
      scoring_policy_version, critic_model, prompt_version,
      input_tokens, output_tokens, latency_ms
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    RETURNING id, audit_job_id, question_revision_id, overall_score, quality_outcome,
              dimension_scores, answer_assessment, summary, uncertainties,
              suggested_difficulty, suggested_bloom_level, rubric_version,
              scoring_policy_version, critic_model, prompt_version,
              input_tokens, output_tokens, latency_ms, created_at;
  `;
  const result = await runner.query(sql, [
    auditJobId,
    questionRevisionId,
    overallScore,
    qualityOutcome,
    JSON.stringify(dimensionScores),
    answerAssessment ? JSON.stringify(answerAssessment) : null,
    summary,
    JSON.stringify(uncertainties || []),
    suggestedDifficulty || null,
    suggestedBloomLevel || null,
    rubricVersion,
    scoringPolicyVersion,
    criticModel,
    promptVersion,
    inputTokens,
    outputTokens,
    latencyMs
  ]);
  return result.rows[0];
}

export async function findAuditReportById(auditId, userId) {
  const sql = `
    SELECT ar.id, ar.audit_job_id, ar.question_revision_id, ar.overall_score,
           ar.quality_outcome, ar.dimension_scores, ar.answer_assessment,
           ar.summary, ar.uncertainties, ar.suggested_difficulty,
           ar.suggested_bloom_level, ar.rubric_version, ar.scoring_policy_version,
           ar.critic_model, ar.prompt_version, ar.input_tokens, ar.output_tokens,
           ar.latency_ms, ar.created_at,
           qr.question_id, qr.revision_number, qr.revision_origin, qr.content_snapshot,
           q.batch_id, gb.assessment_title, gss.document_title, gss.document_version
    FROM audit_reports ar
    INNER JOIN question_revisions qr ON qr.id = ar.question_revision_id
    INNER JOIN questions q ON q.id = qr.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    WHERE ar.id = $1 AND gb.user_id = $2;
  `;
  const result = await query(sql, [auditId, userId]);
  return result.rows[0] || null;
}

export async function listAuditsByQuestionId(questionId, userId, { revisionId, qualityOutcome, page = 1, limit = 10 }) {
  const conditions = ['qr.question_id = $1', 'gb.user_id = $2'];
  const values = [questionId, userId];
  let idx = 3;

  if (revisionId) {
    conditions.push(`ar.question_revision_id = $${idx}`);
    values.push(revisionId);
    idx++;
  }

  if (qualityOutcome && qualityOutcome !== 'all') {
    conditions.push(`ar.quality_outcome = $${idx}`);
    values.push(qualityOutcome);
    idx++;
  }

  const whereClause = conditions.join(' AND ');
  const countSql = `
    SELECT COUNT(*)::int AS total
    FROM audit_reports ar
    INNER JOIN question_revisions qr ON qr.id = ar.question_revision_id
    INNER JOIN questions q ON q.id = qr.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    WHERE ${whereClause};
  `;
  const countRes = await query(countSql, values);
  const total = countRes.rows[0]?.total || 0;

  const offset = (page - 1) * limit;
  const selectSql = `
    SELECT ar.id, ar.audit_job_id, ar.question_revision_id, ar.overall_score,
           ar.quality_outcome, ar.dimension_scores, ar.summary, ar.rubric_version,
           ar.scoring_policy_version, ar.critic_model, ar.created_at,
           qr.revision_number, qr.revision_origin
    FROM audit_reports ar
    INNER JOIN question_revisions qr ON qr.id = ar.question_revision_id
    INNER JOIN questions q ON q.id = qr.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    WHERE ${whereClause}
    ORDER BY ar.created_at DESC
    LIMIT $${idx} OFFSET $${idx + 1};
  `;
  const rowsRes = await query(selectSql, [...values, limit, offset]);

  return {
    audits: rowsRes.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function listAuditWorkspace({
  userId,
  search,
  questionType,
  qualityOutcome,
  severity,
  category,
  difficulty,
  bloomLevel,
  batchId,
  minScore,
  maxScore,
  page = 1,
  limit = 12,
  sort = 'created_desc'
}) {
  const conditions = ['gb.user_id = $1'];
  const values = [userId];
  let idx = 2;

  if (questionType && questionType !== 'all') {
    conditions.push(`q.question_type = $${idx}`);
    values.push(questionType);
    idx++;
  }

  if (difficulty && difficulty !== 'all') {
    conditions.push(`q.difficulty = $${idx}`);
    values.push(difficulty);
    idx++;
  }

  if (bloomLevel && bloomLevel !== 'all') {
    conditions.push(`q.bloom_level = $${idx}`);
    values.push(bloomLevel);
    idx++;
  }

  if (batchId) {
    conditions.push(`q.batch_id = $${idx}`);
    values.push(batchId);
    idx++;
  }

  if (search) {
    conditions.push(`(q.question_text ILIKE $${idx} OR q.topic ILIKE $${idx} OR gb.assessment_title ILIKE $${idx})`);
    values.push(`%${search}%`);
    idx++;
  }

  if (qualityOutcome && qualityOutcome !== 'all') {
    if (qualityOutcome === 'not_audited') {
      conditions.push(`ar.id IS NULL AND (aj.status IS NULL OR aj.status != 'failed')`);
    } else if (qualityOutcome === 'failed') {
      conditions.push(`aj.status = 'failed'`);
    } else {
      conditions.push(`ar.quality_outcome = $${idx}`);
      values.push(qualityOutcome);
      idx++;
    }
  }

  if (minScore !== undefined) {
    conditions.push(`ar.overall_score >= $${idx}`);
    values.push(minScore);
    idx++;
  }

  if (maxScore !== undefined) {
    conditions.push(`ar.overall_score <= $${idx}`);
    values.push(maxScore);
    idx++;
  }

  if (severity && severity !== 'all') {
    conditions.push(`EXISTS (SELECT 1 FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.severity = $${idx})`);
    values.push(severity);
    idx++;
  }

  if (category && category !== 'all') {
    conditions.push(`EXISTS (SELECT 1 FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.category = $${idx})`);
    values.push(category);
    idx++;
  }

  const whereClause = conditions.join(' AND ');

  const baseFrom = `
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN question_revisions qr ON qr.id = q.active_revision_id
    LEFT JOIN LATERAL (
      SELECT * FROM audit_reports
      WHERE question_revision_id = qr.id
      ORDER BY created_at DESC
      LIMIT 1
    ) ar ON TRUE
    LEFT JOIN LATERAL (
      SELECT * FROM audit_jobs
      WHERE question_revision_id = qr.id
      ORDER BY created_at DESC
      LIMIT 1
    ) aj ON TRUE
  `;

  const countSql = `SELECT COUNT(*)::int AS total ${baseFrom} WHERE ${whereClause};`;
  const countRes = await query(countSql, values);
  const total = countRes.rows[0]?.total || 0;

  const sortMap = {
    created_desc: 'q.created_at DESC',
    created_asc: 'q.created_at ASC',
    score_asc: 'ar.overall_score ASC NULLS LAST',
    score_desc: 'ar.overall_score DESC NULLS LAST'
  };
  const orderBy = sortMap[sort] || 'q.created_at DESC';
  const offset = (page - 1) * limit;

  const selectSql = `
    SELECT q.id AS question_id, q.batch_id, q.question_type, q.question_text,
           q.difficulty, q.bloom_level, q.topic, q.created_at,
           gb.assessment_title,
           qr.id AS revision_id, qr.revision_number,
           ar.id AS audit_report_id, ar.overall_score, ar.quality_outcome,
           ar.created_at AS audited_at,
           aj.id AS latest_job_id, aj.status AS latest_job_status, aj.error_code AS latest_job_error,
           (SELECT COUNT(*)::int FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.severity = 'critical') AS critical_issue_count,
           (SELECT COUNT(*)::int FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.severity = 'major') AS major_issue_count
    ${baseFrom}
    WHERE ${whereClause}
    ORDER BY ${orderBy}
    LIMIT $${idx} OFFSET $${idx + 1};
  `;

  const rowsRes = await query(selectSql, [...values, limit, offset]);

  const statsSql = `
    SELECT
      COUNT(*)::int AS total_questions,
      COUNT(ar.id)::int AS audited_questions,
      COUNT(CASE WHEN ar.id IS NULL AND (aj.status IS NULL OR aj.status != 'failed') THEN 1 END)::int AS awaiting_audit,
      COUNT(CASE WHEN ar.quality_outcome = 'passed' THEN 1 END)::int AS passed_count,
      COUNT(CASE WHEN ar.quality_outcome = 'needs_revision' THEN 1 END)::int AS needs_revision_count,
      COUNT(CASE WHEN ar.quality_outcome = 'critical_issues' THEN 1 END)::int AS critical_issues_count,
      COUNT(CASE WHEN ar.quality_outcome = 'inconclusive' THEN 1 END)::int AS inconclusive_count,
      COUNT(CASE WHEN aj.status = 'failed' AND ar.id IS NULL THEN 1 END)::int AS failed_audit_count,
      ROUND(AVG(ar.overall_score), 2)::numeric AS average_score
    ${baseFrom}
    WHERE gb.user_id = $1;
  `;
  const statsRes = await query(statsSql, [userId]);

  return {
    items: rowsRes.rows,
    stats: statsRes.rows[0] || {},
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}
