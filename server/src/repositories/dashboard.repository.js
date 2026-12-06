import { query } from '../config/db.js';

export async function getOverview(userId) {
  const docSql = `
    SELECT
      COUNT(*)::int AS total_documents,
      COUNT(CASE WHEN status = 'draft' THEN 1 END)::int AS draft_documents,
      COUNT(CASE WHEN status = 'ready' THEN 1 END)::int AS ready_documents,
      COUNT(CASE WHEN status = 'archived' THEN 1 END)::int AS archived_documents
    FROM documents
    WHERE user_id = $1;
  `;
  const docResult = await query(docSql, [userId]);
  const docRow = docResult.rows[0] || {};

  const genSql = `
    SELECT
      COUNT(*)::int AS total_batches,
      COUNT(CASE WHEN status = 'completed' THEN 1 END)::int AS completed_batches
    FROM generation_batches
    WHERE user_id = $1;
  `;
  const genResult = await query(genSql, [userId]);
  const genRow = genResult.rows[0] || {};

  const qSql = `
    SELECT
      COUNT(*)::int AS total_questions,
      COUNT(CASE WHEN q.question_type = 'mcq' THEN 1 END)::int AS mcq_count,
      COUNT(CASE WHEN q.question_type = 'debugging' THEN 1 END)::int AS debugging_count,
      COUNT(CASE WHEN q.difficulty = 'easy' THEN 1 END)::int AS easy_count,
      COUNT(CASE WHEN q.difficulty = 'medium' THEN 1 END)::int AS medium_count,
      COUNT(CASE WHEN q.difficulty = 'hard' THEN 1 END)::int AS hard_count
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    WHERE gb.user_id = $1;
  `;
  const qResult = await query(qSql, [userId]);
  const qRow = qResult.rows[0] || {};

  const auditSql = `
    SELECT
      COUNT(ar.id)::int AS audited_questions,
      COUNT(CASE WHEN ar.quality_outcome = 'passed' THEN 1 END)::int AS audit_passed_count,
      COUNT(CASE WHEN ar.quality_outcome = 'needs_revision' THEN 1 END)::int AS audit_needs_revision_count,
      COUNT(CASE WHEN ar.quality_outcome = 'critical_issues' THEN 1 END)::int AS audit_critical_issues_count,
      COUNT(CASE WHEN ar.quality_outcome = 'inconclusive' THEN 1 END)::int AS audit_inconclusive_count,
      ROUND(AVG(ar.overall_score), 2)::numeric AS average_audit_score
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN LATERAL (
      SELECT id, overall_score, quality_outcome
      FROM audit_reports
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) ar ON TRUE
    WHERE gb.user_id = $1;
  `;
  const auditResult = await query(auditSql, [userId]);
  const auditRow = auditResult.rows[0] || {};

  const reviewSql = `
    SELECT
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
  const reviewResult = await query(reviewSql, [userId]);
  const reviewRow = reviewResult.rows[0] || {};

  const publishSql = `
    SELECT
      (SELECT COUNT(*)::int FROM assessments WHERE user_id = $1) AS total_assessments,
      (SELECT COUNT(*)::int FROM assessments WHERE user_id = $1 AND status = 'published') AS published_assessments,
      (SELECT COUNT(*)::int FROM assessment_versions WHERE user_id = $1) AS published_versions,
      (SELECT COUNT(*)::int FROM assessment_exports WHERE user_id = $1 AND status = 'completed') AS completed_exports;
  `;
  const publishResult = await query(publishSql, [userId]);
  const publishRow = publishResult.rows[0] || {};

  return {
    totalDocuments: docRow.total_documents || 0,
    draftDocuments: docRow.draft_documents || 0,
    readyDocuments: docRow.ready_documents || 0,
    archivedDocuments: docRow.archived_documents || 0,
    totalBatches: genRow.total_batches || 0,
    completedBatches: genRow.completed_batches || 0,
    totalQuestions: qRow.total_questions || 0,
    mcqCount: qRow.mcq_count || 0,
    debuggingCount: qRow.debugging_count || 0,
    difficultyDistribution: {
      easy: qRow.easy_count || 0,
      medium: qRow.medium_count || 0,
      hard: qRow.hard_count || 0
    },
    auditStatistics: {
      auditedQuestions: auditRow.audited_questions || 0,
      passedCount: auditRow.audit_passed_count || 0,
      needsRevisionCount: auditRow.audit_needs_revision_count || 0,
      criticalIssuesCount: auditRow.audit_critical_issues_count || 0,
      inconclusiveCount: auditRow.audit_inconclusive_count || 0,
      averageAuditScore: auditRow.average_audit_score !== null && auditRow.average_audit_score !== undefined
        ? Number(auditRow.average_audit_score)
        : null
    },
    reviewStatistics: {
      pendingReview: reviewRow.pending_review || 0,
      inReview: reviewRow.in_review || 0,
      approved: reviewRow.approved || 0,
      rejected: reviewRow.rejected || 0,
      changesRequested: reviewRow.changes_requested || 0,
      editedByHuman: reviewRow.edited_by_human || 0,
      totalReviewSeconds: reviewRow.total_review_seconds || 0
    },
    publishingStatistics: {
      totalAssessments: publishRow.total_assessments || 0,
      publishedAssessments: publishRow.published_assessments || 0,
      publishedVersions: publishRow.published_versions || 0,
      completedExports: publishRow.completed_exports || 0
    }
  };
}

export async function getRecentDocuments(userId, limit = 5) {
  const sql = `
    SELECT id, title, subject, topic, status, version, updated_at, created_at,
           SUBSTRING(content FROM 1 FOR 150) as content_preview
    FROM documents
    WHERE user_id = $1 AND status != 'archived'
    ORDER BY updated_at DESC
    LIMIT $2;
  `;
  const result = await query(sql, [userId, limit]);
  return result.rows;
}
