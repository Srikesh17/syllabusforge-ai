import { query } from '../config/db.js';

export async function findDraft(questionId, userId) {
  const sql = `
    SELECT rd.*
    FROM review_drafts rd
    WHERE rd.question_id = $1 AND rd.user_id = $2;
  `;
  const result = await query(sql, [questionId, userId]);
  return result.rows[0] || null;
}

export async function upsertDraft({
  questionId,
  userId,
  baseRevisionId,
  draftSnapshot,
  editReason = '',
  expectedVersion
}) {
  const existing = await findDraft(questionId, userId);

  if (!existing) {
    const insertSql = `
      INSERT INTO review_drafts (
        question_id, user_id, base_revision_id, draft_snapshot, edit_reason, version
      )
      VALUES ($1, $2, $3, $4, $5, 1)
      RETURNING *;
    `;
    const result = await query(insertSql, [
      questionId,
      userId,
      baseRevisionId,
      JSON.stringify(draftSnapshot),
      editReason
    ]);
    return { draft: result.rows[0], conflict: false };
  }

  if (expectedVersion !== undefined && existing.version !== expectedVersion) {
    return { draft: existing, conflict: true };
  }

  const updateSql = `
    UPDATE review_drafts
    SET base_revision_id = $3,
        draft_snapshot = $4,
        edit_reason = $5,
        version = version + 1,
        updated_at = NOW()
    WHERE question_id = $1 AND user_id = $2 AND version = $6
    RETURNING *;
  `;
  const result = await query(updateSql, [
    questionId,
    userId,
    baseRevisionId,
    JSON.stringify(draftSnapshot),
    editReason,
    existing.version
  ]);

  if (!result.rows[0]) {
    const latest = await findDraft(questionId, userId);
    return { draft: latest, conflict: true };
  }

  return { draft: result.rows[0], conflict: false };
}

export async function deleteDraft(dbClient, questionId, userId) {
  const runner = dbClient || { query };
  const sql = `
    DELETE FROM review_drafts
    WHERE question_id = $1 AND user_id = $2
    RETURNING id;
  `;
  const result = await runner.query(sql, [questionId, userId]);
  return result.rows[0] || null;
}
