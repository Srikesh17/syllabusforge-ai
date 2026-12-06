import { query, withTransaction } from '../config/db.js';

export async function ensureReviewState(dbClient, questionId, userId) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO question_review_states (question_id, user_id, review_status)
    VALUES ($1, $2, 'pending_review')
    ON CONFLICT (question_id) DO NOTHING
    RETURNING *;
  `;
  await runner.query(sql, [questionId, userId]);
}

export async function listReviewQueue(userId, filters = {}) {
  const {
    status = 'all',
    auditStatus = 'all',
    verdict = 'all',
    questionType = 'all',
    difficulty = 'all',
    search = '',
    page = 1,
    limit = 20
  } = filters;

  const conditions = ['gb.user_id = $1'];
  const values = [userId];
  let idx = 2;

  if (status && status !== 'all') {
    conditions.push(`COALESCE(qrs.review_status, 'pending_review') = $${idx}`);
    values.push(status);
    idx++;
  }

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

  if (auditStatus && auditStatus !== 'all') {
    conditions.push(`COALESCE(aj.status, 'pending') = $${idx}`);
    values.push(auditStatus);
    idx++;
  }

  if (verdict && verdict !== 'all') {
    if (verdict === 'pass') {
      conditions.push(`ar.quality_outcome = 'passed'`);
    } else if (verdict === 'needs_review') {
      conditions.push(`ar.quality_outcome IN ('needs_revision', 'inconclusive')`);
    } else if (verdict === 'critical_issue') {
      conditions.push(`ar.quality_outcome = 'critical_issues'`);
    }
  }

  if (search) {
    conditions.push(`(q.question_text ILIKE $${idx} OR q.topic ILIKE $${idx} OR gb.assessment_title ILIKE $${idx})`);
    values.push(`%${search}%`);
    idx++;
  }

  const whereClause = conditions.join(' AND ');

  const countSql = `
    SELECT COUNT(*)::int AS total
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    LEFT JOIN LATERAL (
      SELECT id, quality_outcome
      FROM audit_reports
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) ar ON TRUE
    LEFT JOIN LATERAL (
      SELECT status
      FROM audit_jobs
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) aj ON TRUE
    WHERE ${whereClause};
  `;
  const countResult = await query(countSql, values);
  const total = countResult.rows[0]?.total || 0;

  const offset = (page - 1) * limit;
  const selectSql = `
    SELECT q.id, q.batch_id, q.question_type, q.question_text, q.difficulty, q.bloom_level,
           q.topic, q.tags, q.active_revision_id, q.created_at, q.updated_at,
           gb.assessment_title, gss.document_title,
           COALESCE(qrs.review_status, 'pending_review') AS review_status,
           qrs.approved_revision_id,
           qrs.reviewed_at,
           qrs.review_notes,
           qrs.rejection_reason,
           COALESCE(qrs.has_human_edits, FALSE) AS has_human_edits,
           COALESCE(qrs.active_review_seconds, 0) AS active_review_seconds,
           ar.id AS latest_audit_report_id,
           ar.overall_score AS latest_audit_score,
           ar.quality_outcome AS latest_quality_outcome,
           aj.status AS latest_audit_job_status,
           (SELECT COUNT(*)::int FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.severity = 'critical') AS critical_issue_count,
           (SELECT COUNT(*)::int FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.severity = 'major') AS major_issue_count,
           (SELECT COUNT(*)::int FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.severity = 'minor') AS minor_issue_count
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    LEFT JOIN LATERAL (
      SELECT id, overall_score, quality_outcome
      FROM audit_reports
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) ar ON TRUE
    LEFT JOIN LATERAL (
      SELECT status
      FROM audit_jobs
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) aj ON TRUE
    WHERE ${whereClause}
    ORDER BY
      CASE COALESCE(qrs.review_status, 'pending_review')
        WHEN 'changes_requested' THEN 1
        WHEN 'in_review' THEN 2
        WHEN 'pending_review' THEN 3
        WHEN 'rejected' THEN 4
        WHEN 'approved' THEN 5
        ELSE 6
      END ASC,
      q.created_at DESC
    LIMIT $${idx} OFFSET $${idx + 1};
  `;
  const rowsResult = await query(selectSql, [...values, limit, offset]);

  return {
    items: rowsResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
}

export async function getReviewSummaryCounts(userId) {
  const sql = `
    SELECT
      COUNT(*)::int AS total_questions,
      COUNT(CASE WHEN COALESCE(qrs.review_status, 'pending_review') = 'pending_review' THEN 1 END)::int AS pending_review,
      COUNT(CASE WHEN qrs.review_status = 'in_review' THEN 1 END)::int AS in_review,
      COUNT(CASE WHEN qrs.review_status = 'approved' THEN 1 END)::int AS approved,
      COUNT(CASE WHEN qrs.review_status = 'rejected' THEN 1 END)::int AS rejected,
      COUNT(CASE WHEN qrs.review_status = 'changes_requested' THEN 1 END)::int AS changes_requested,
      COUNT(CASE WHEN qrs.has_human_edits = TRUE THEN 1 END)::int AS edited_by_human,
      COALESCE(SUM(qrs.active_review_seconds), 0)::int AS total_review_seconds
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    WHERE gb.user_id = $1;
  `;
  const result = await query(sql, [userId]);
  return result.rows[0] || {
    total_questions: 0,
    pending_review: 0,
    in_review: 0,
    approved: 0,
    rejected: 0,
    changes_requested: 0,
    edited_by_human: 0,
    total_review_seconds: 0
  };
}

export async function findReviewState(questionId, userId) {
  const sql = `
    SELECT qrs.*, q.active_revision_id, q.batch_id, gb.user_id AS owner_id
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    WHERE q.id = $1 AND gb.user_id = $2;
  `;
  const result = await query(sql, [questionId, userId]);
  return result.rows[0] || null;
}

export async function upsertReviewState(dbClient, {
  questionId,
  userId,
  reviewStatus,
  approvedRevisionId = null,
  reviewedBy = null,
  reviewedAt = null,
  reviewNotes = null,
  rejectionReason = null,
  hasHumanEdits = false
}) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO question_review_states (
      question_id, user_id, review_status, approved_revision_id,
      reviewed_by, reviewed_at, review_notes, rejection_reason, has_human_edits
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    ON CONFLICT (question_id)
    DO UPDATE SET
      review_status = EXCLUDED.review_status,
      approved_revision_id = EXCLUDED.approved_revision_id,
      reviewed_by = EXCLUDED.reviewed_by,
      reviewed_at = EXCLUDED.reviewed_at,
      review_notes = COALESCE(EXCLUDED.review_notes, question_review_states.review_notes),
      rejection_reason = EXCLUDED.rejection_reason,
      has_human_edits = question_review_states.has_human_edits OR EXCLUDED.has_human_edits,
      updated_at = NOW()
    RETURNING *;
  `;
  const result = await runner.query(sql, [
    questionId,
    userId,
    reviewStatus,
    approvedRevisionId,
    reviewedBy,
    reviewedAt,
    reviewNotes,
    rejectionReason,
    hasHumanEdits
  ]);
  return result.rows[0];
}

export async function insertReviewDecision(dbClient, {
  questionId,
  revisionId = null,
  userId,
  previousStatus,
  newStatus,
  decisionAction,
  reason = null,
  notes = null,
  overrideNonCritical = false
}) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO review_decisions (
      question_id, revision_id, user_id, previous_status, new_status,
      decision_action, reason, notes, override_non_critical
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *;
  `;
  const result = await runner.query(sql, [
    questionId,
    revisionId,
    userId,
    previousStatus,
    newStatus,
    decisionAction,
    reason,
    notes,
    overrideNonCritical
  ]);
  return result.rows[0];
}

export async function listReviewDecisions(questionId, userId) {
  const sql = `
    SELECT rd.*, u.full_name AS reviewer_name, u.email AS reviewer_email,
           qr.revision_number
    FROM review_decisions rd
    INNER JOIN questions q ON q.id = rd.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN users u ON u.id = rd.user_id
    LEFT JOIN question_revisions qr ON qr.id = rd.revision_id
    WHERE rd.question_id = $1 AND gb.user_id = $2
    ORDER BY rd.created_at DESC;
  `;
  const result = await query(sql, [questionId, userId]);
  return result.rows;
}

export async function listIssueDispositionsForRevision(questionId, revisionId, userId) {
  const sql = `
    SELECT aid.*
    FROM audit_issue_dispositions aid
    INNER JOIN questions q ON q.id = aid.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    WHERE aid.question_id = $1 AND aid.revision_id = $2 AND gb.user_id = $3;
  `;
  const result = await query(sql, [questionId, revisionId, userId]);
  return result.rows;
}

export async function findAuditIssueForUser(issueId, userId) {
  const sql = `
    SELECT ai.*, ar.question_id, ar.question_revision_id
    FROM audit_issues ai
    INNER JOIN audit_reports ar ON ar.id = ai.audit_report_id
    INNER JOIN questions q ON q.id = ar.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    WHERE ai.id = $1 AND gb.user_id = $2;
  `;
  const result = await query(sql, [issueId, userId]);
  return result.rows[0] || null;
}

export async function upsertIssueDisposition({
  auditIssueId,
  questionId,
  revisionId,
  userId,
  disposition,
  reason = null
}) {
  const sql = `
    INSERT INTO audit_issue_dispositions (
      audit_issue_id, question_id, revision_id, user_id, disposition, reason, updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, NOW())
    ON CONFLICT (audit_issue_id, user_id)
    DO UPDATE SET
      disposition = EXCLUDED.disposition,
      reason = EXCLUDED.reason,
      updated_at = NOW()
    RETURNING *;
  `;
  const result = await query(sql, [
    auditIssueId,
    questionId,
    revisionId,
    userId,
    disposition,
    reason
  ]);
  return result.rows[0];
}

export async function applyReviewTransitionTransaction(fn) {
  return withTransaction(fn);
}
