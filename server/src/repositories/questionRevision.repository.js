import { query } from '../config/db.js';
import { computeContentHash } from '../utils/contentHash.js';

export async function createRevision(dbClient, {
  questionId,
  revisionNumber,
  parentRevisionId = null,
  revisionOrigin,
  contentSnapshot,
  createdBy = null,
  editReason = null
}) {
  const runner = dbClient || { query };
  const contentHash = computeContentHash(JSON.stringify(contentSnapshot));
  const sql = `
    INSERT INTO question_revisions (
      question_id, revision_number, parent_revision_id, revision_origin,
      content_snapshot, content_hash, created_by, edit_reason
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING id, question_id, revision_number, parent_revision_id, revision_origin,
              content_snapshot, content_hash, created_by, edit_reason, created_at;
  `;
  const result = await runner.query(sql, [
    questionId,
    revisionNumber,
    parentRevisionId,
    revisionOrigin,
    JSON.stringify(contentSnapshot),
    contentHash,
    createdBy,
    editReason
  ]);
  return result.rows[0];
}

export async function getNextRevisionNumber(dbClient, questionId) {
  const runner = dbClient || { query };
  const sql = `
    SELECT COALESCE(MAX(revision_number), 0)::int + 1 AS next_rev
    FROM question_revisions
    WHERE question_id = $1;
  `;
  const result = await runner.query(sql, [questionId]);
  return result.rows[0]?.next_rev || 1;
}

export async function findRevisionById(revisionId, userId) {
  const sql = `
    SELECT qr.id, qr.question_id, qr.revision_number, qr.parent_revision_id,
           qr.revision_origin, qr.content_snapshot, qr.content_hash, qr.created_at,
           q.batch_id, gb.user_id, gb.assessment_title, gb.configuration,
           gss.document_title, gss.document_version, gss.source_sections
    FROM question_revisions qr
    INNER JOIN questions q ON q.id = qr.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    WHERE qr.id = $1 AND gb.user_id = $2;
  `;
  const result = await query(sql, [revisionId, userId]);
  return result.rows[0] || null;
}

export async function listRevisionsByQuestionId(questionId, userId) {
  const sql = `
    SELECT qr.id, qr.question_id, qr.revision_number, qr.parent_revision_id,
           qr.revision_origin, qr.content_snapshot, qr.content_hash,
           qr.created_by, qr.edit_reason, qr.created_at,
           u.full_name AS created_by_name,
           ar.id AS latest_audit_report_id,
           ar.overall_score AS latest_audit_score,
           ar.quality_outcome AS latest_quality_outcome,
           ar.rubric_version AS latest_rubric_version,
           ar.scoring_policy_version AS latest_scoring_policy_version
    FROM question_revisions qr
    INNER JOIN questions q ON q.id = qr.question_id
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN users u ON u.id = qr.created_by
    LEFT JOIN LATERAL (
      SELECT id, overall_score, quality_outcome, rubric_version, scoring_policy_version
      FROM audit_reports
      WHERE question_revision_id = qr.id
      ORDER BY created_at DESC
      LIMIT 1
    ) ar ON TRUE
    WHERE qr.question_id = $1 AND gb.user_id = $2
    ORDER BY qr.revision_number DESC;
  `;
  const result = await query(sql, [questionId, userId]);
  return result.rows;
}

export async function setActiveRevision(questionId, revisionId, expectedActiveRevisionId) {
  let sql;
  let params;
  if (expectedActiveRevisionId !== undefined && expectedActiveRevisionId !== null) {
    sql = `
      UPDATE questions
      SET active_revision_id = $2, updated_at = NOW()
      WHERE id = $1 AND active_revision_id = $3
      RETURNING id, active_revision_id, updated_at;
    `;
    params = [questionId, revisionId, expectedActiveRevisionId];
  } else {
    sql = `
      UPDATE questions
      SET active_revision_id = $2, updated_at = NOW()
      WHERE id = $1
      RETURNING id, active_revision_id, updated_at;
    `;
    params = [questionId, revisionId];
  }
  const result = await query(sql, params);
  return result.rows[0] || null;
}
